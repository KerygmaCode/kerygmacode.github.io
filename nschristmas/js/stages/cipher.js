import { h, shuffle } from '../util.js';
import { avatarHTML } from '../art.js';

const PHRASE = 'LOOK UNDER THE TREE';
const LETTERS = [...new Set(PHRASE.replace(/ /g, ''))]; // 10 unique letters
const SYMS = ['◆', '▲', '●', '■', '✚', '✦', '☾', '♪', '♠', '✿'].map((s) => s + '︎');
const COLS = ['#F2C14E', '#E24B4A', '#5DCAA5', '#85B7EB', '#ED93B1', '#AFA9EC', '#F0997B', '#97C459', '#FAC775', '#9FE1CB'];

export default {
  id: 'cipher',
  room: "Santa's Toy Workshop",
  title: 'The Elf Code',
  letter: 'I',
  est: 6,
  story: 'The head elf left you a coded note about where the next ornament is hiding. The symbol key was torn into pieces, and every teammate is holding a different piece. Talk to each other, share what you hold, and crack the message.',
  hints: [
    'You each see only some symbols. Read yours out loud on the call, then type the letters into the shared boxes.',
    'The message is three short words, and the last word is something that gets decorated in December.',
  ],
  init: (r) => ({ perm: shuffle(LETTERS, r).join('') }),

  mount(root, ctx) {
    const note = h('div', { class: 'note' });
    const keyBox = h('div', { class: 'card keycard' });
    const bench = h('div', { class: 'bench' });
    const status = h('div', { class: 'tiny mute center' });
    const hintBtn = h('button', { class: 'btn ghost small', type: 'button' }, 'Reveal 2 letters (+30s)');
    const inputs = [];
    SYMS.forEach((s, i) => {
      const inp = h('input', { type: 'text', maxlength: 1, autocomplete: 'off', 'aria-label': `Letter for symbol ${i + 1}`, class: 'sym-in' });
      inp.addEventListener('input', () => {
        const v = inp.value.toUpperCase().replace(/[^A-Z]/g, '');
        inp.value = v;
        ctx.set('g' + i, v || null);
      });
      inp.addEventListener('focus', () => inp.select());
      bench.append(h('label', { class: 'bench-cell' }, h('span', { class: 'sym', style: { color: COLS[i] } }, s), inp));
      inputs.push(inp);
    });
    hintBtn.addEventListener('click', () => {
      const st = ctx.state() || {};
      const miss = [];
      SYMS.forEach((_, i) => { if (st['g' + i] !== st.perm[i]) miss.push(i); });
      miss.slice(0, 2).forEach((i) => ctx.set('g' + i, st.perm[i]));
      ctx.penalty(30, 'revealed 2 cipher letters');
    });
    root.append(
      h('div', { class: 'card' }, h('div', { class: 'label' }, 'The coded note'), note),
      keyBox,
      h('div', { class: 'card' }, h('div', { class: 'label' }, 'Shared decoding bench (everyone sees what you type)'), bench, h('div', { class: 'row between' }, status, hintBtn)),
    );

    return {
      update(state, members) {
        if (!state || !state.perm) return;
        const perm = state.perm;
        const n = Math.max(1, members.length);
        const idx = ctx.myIndex();
        const mine = SYMS.map((_, i) => i).filter((i) => i % n === Math.max(0, idx));
        // coded note
        note.innerHTML = '';
        PHRASE.split(' ').forEach((word) => {
          const w = h('span', { class: 'word' });
          [...word].forEach((ch) => {
            const i = perm.indexOf(ch);
            const g = state['g' + i];
            w.append(h('span', { class: 'ch' }, h('span', { class: 'sym', style: { color: COLS[i] } }, SYMS[i]), h('span', { class: 'dec' + (g ? '' : ' empty') }, g || '·')));
          });
          note.append(w);
        });
        // my key
        keyBox.innerHTML = '';
        keyBox.append(
          h('div', { class: 'label' }, 'Your piece of the key (only you can see this)'),
          h('div', { class: 'keylist' }, mine.map((i) => h('span', { class: 'keyitem' }, h('span', { class: 'sym', style: { color: COLS[i] } }, SYMS[i]), ' = ', h('b', null, perm[i])))),
          h('div', { class: 'tiny mute' }, members.length > 1 ? 'Your teammates hold the other symbols. Share yours on the call!' : 'You are solo, so you hold the whole key.'),
        );
        // bench
        let filled = 0;
        let right = 0;
        SYMS.forEach((_, i) => {
          const g = state['g' + i] || '';
          if (document.activeElement !== inputs[i]) inputs[i].value = g;
          if (g) filled++;
          if (g === perm[i]) right++;
        });
        status.textContent = filled === SYMS.length && right < SYMS.length ? 'All boxes are filled, but the message is not right yet. Double-check with your teammates.' : `${filled} of ${SYMS.length} symbols filled in`;
        if (right === SYMS.length) ctx.complete();
      },
    };
  },
};
