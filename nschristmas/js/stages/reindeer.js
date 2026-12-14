import { h } from '../util.js';
import { DEER, reindeerSVG, avatarHTML } from '../art.js';

const NAMES = Object.keys(DEER);
// Front → back. The clues below have exactly one solution (checked in tests).
export const SOLUTION = ['Prancer', 'Dasher', 'Rudolph', 'Vixen', 'Dancer'];
export const CLUES = [
  'Rudolph is exactly in the middle of the line.',
  'Dasher is directly in front of Rudolph.',
  'Vixen is somewhere behind Rudolph, but not in last place.',
  'Dancer is not in front of Prancer.',
  'Nobody is in front of Prancer. Prancer leads the way.',
  'Dancer brings up the rear, in last place.',
];

export default {
  id: 'reindeer',
  room: 'The Sleigh Stable',
  title: 'The Sleigh Lineup',
  letter: 'E',
  est: 6,
  story: 'Santa’s sleigh team is tangled up in the stable. Five reindeer must be hitched in the right order, front to back. Each of you has overheard different clues, so compare notes on the call.',
  hints: [
    'Start with the clue that gives an exact position, then find who must sit right beside that spot.',
    'Front of the sleigh is position 1. Place Rudolph first, then Dasher, then work out the back.',
  ],
  init: () => ({ started: 1 }),

  mount(root, ctx) {
    const clueBox = h('div', { class: 'card clues' });
    const slots = h('div', { class: 'slots' });
    const tray = h('div', { class: 'tray' });
    const msg = h('div', { class: 'tiny mute center' });
    const check = h('button', { class: 'btn', type: 'button' }, 'Check the lineup');
    let selected = null;
    let line = {};
    const slotEls = [0, 1, 2, 3, 4].map((i) => {
      const s = h('button', { type: 'button', class: 'slot', 'aria-label': `Position ${i + 1}` },
        h('span', { class: 'pos' }, i === 0 ? 'Front' : i === 4 ? 'Back' : `#${i + 1}`), h('span', { class: 'fill' }));
      s.addEventListener('click', () => {
        const cur = line['p' + i];
        if (selected) {
          const upd = {};
          NAMES.forEach((n, k) => { if (line['p' + k] === selected) upd['line/p' + k] = null; });
          upd['line/p' + i] = selected;
          ctx.update(upd);
          selected = null;
          renderTray();
        } else if (cur) ctx.set('line/p' + i, null);
      });
      slots.append(s);
      return s;
    });
    const trayBtns = NAMES.map((n) => {
      const b = h('button', { type: 'button', class: 'deer', html: `${reindeerSVG(n, 54)}<span>${n}</span>` });
      b.addEventListener('click', () => { selected = selected === n ? null : n; renderTray(); });
      tray.append(b);
      return { n, b };
    });
    function renderTray() {
      const placed = new Set(Object.values(line));
      trayBtns.forEach(({ n, b }) => {
        b.classList.toggle('sel', selected === n);
        b.classList.toggle('placed', placed.has(n));
      });
      slots.classList.toggle('armed', !!selected);
    }
    check.addEventListener('click', () => {
      const guess = [0, 1, 2, 3, 4].map((i) => line['p' + i]);
      if (guess.some((g) => !g)) { msg.textContent = 'Fill all five positions first.'; msg.className = 'tiny bad center'; return; }
      const right = guess.filter((g, i) => g === SOLUTION[i]).length;
      if (right === 5) { ctx.complete(); return; }
      ctx.set('check', { n: right, by: ctx.pid, t: ctx.now() });
      ctx.say(`checked the lineup: ${right} of 5 in the right spot`, 'miss');
      ctx.penalty(10, 'checked a wrong lineup');
    });
    root.append(clueBox, h('div', { class: 'card' }, h('div', { class: 'label' }, 'The sleigh (click a reindeer, then click a spot)'), slots, tray, h('div', { class: 'row between' }, msg, check)));

    return {
      update(state, members) {
        state = state || {};
        line = state.line || {};
        const n = Math.max(1, members.length);
        const idx = Math.max(0, ctx.myIndex());
        const mine = CLUES.map((c, i) => ({ c, i })).filter(({ i }) => i % n === idx);
        clueBox.innerHTML = '';
        clueBox.append(
          h('div', { class: 'label' }, 'Clues you overheard (only you can see these)'),
          h('ul', { class: 'cluelist' }, mine.map(({ c }) => h('li', null, c))),
          h('div', { class: 'tiny mute' }, n > 1 ? 'Your teammates overheard other clues. Share yours out loud!' : 'You are solo, so you heard everything.'),
        );
        slotEls.forEach((s, i) => {
          const name = line['p' + i];
          s.classList.toggle('filled', !!name);
          s.querySelector('.fill').innerHTML = name ? `${reindeerSVG(name, 58)}<b>${name}</b>` : '';
        });
        renderTray();
        const c = state.check;
        if (c && ctx.now() - c.t < 15000) {
          const m = members.find((x) => x.pid === c.by);
          msg.innerHTML = `${m ? avatarHTML(m.icon, 18) + ' ' : ''}Not yet: ${c.n} of 5 are in the right place.`;
          msg.className = 'tiny bad center';
        } else if (!msg.textContent.startsWith('Fill')) { msg.textContent = ''; }
      },
    };
  },
};
