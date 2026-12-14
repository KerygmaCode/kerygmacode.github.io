import { h, norm, lev } from '../util.js';
import { avatarHTML } from '../art.js';

// Keys in shared state are prefixed ("s0") so Firebase never turns them into arrays.
const PUZZLES = [
  { e: '🏠👦😱', cat: 'Movie', a: ['Home Alone'] },
  { e: '🧝🍝🍬', cat: 'Movie', a: ['Elf'] },
  { e: '❄️🐻🚂', cat: 'Movie', a: ['The Polar Express', 'Polar Express'] },
  { e: '🟢😈🎁🏃', cat: 'Movie', a: ['How the Grinch Stole Christmas', 'The Grinch', 'Grinch'] },
  { e: '🎅📜✍️', cat: 'Movie', a: ['The Santa Clause', 'Santa Clause'] },
  { e: '🔔🎸', cat: 'Song', a: ['Jingle Bell Rock'] },
  { e: '🦌🔴👃', cat: 'Song', a: ['Rudolph the Red-Nosed Reindeer', 'Rudolph the Red Nosed Reindeer', 'Rudolph'] },
  { e: '⬜🎄', cat: 'Song', a: ['White Christmas'] },
  { e: '🤫🌃', cat: 'Song', a: ['Silent Night'] },
  { e: '🥶⛄🎩', cat: 'Song', a: ['Frosty the Snowman', 'Frosty'] },
  { e: '1️⃣2️⃣📅🎄', cat: 'Song', a: ['The Twelve Days of Christmas', '12 Days of Christmas', 'Twelve Days of Christmas'] },
  { e: '🎅🚶🏙️', cat: 'Song', a: ["Santa Claus Is Comin' to Town", 'Santa Claus Is Coming to Town', 'Santa Claus Comin to Town'] },
];
const NEED = 10;

const pattern = (ans) => ans.split(' ').map((w) => w[0] + '_'.repeat(Math.max(0, w.length - 1))).join('   ');
const isMatch = (guess, answers) => {
  const g = norm(guess);
  if (!g) return false;
  return answers.some((a) => {
    const n = norm(a);
    return g === n || (n.length >= 9 && lev(g, n) <= 1);
  });
};

export default {
  id: 'emoji',
  room: 'Carol Corner',
  title: 'Emoji Carols & Cinema',
  letter: 'J',
  est: 8,
  story: 'The village carolers lost their songbooks and can only communicate in emoji. Decode what they are trying to sing, or watch, and you can earn the first ornament. Solve any 10 of the 12 puzzles.',
  hints: [
    'Every answer is a Christmas movie or a Christmas song. Look at the label on each card.',
    'Use "Reveal letters" on a puzzle to see the first letter of each word. It costs 15 seconds.',
  ],
  init: () => ({ started: 1 }),

  mount(root, ctx) {
    const prog = h('div', { class: 'progress' });
    const bar = h('div', { class: 'bar' }, h('i'));
    prog.append(h('span', { class: 'progress-label' }), bar);
    const grid = h('div', { class: 'emoji-grid' });
    const cards = PUZZLES.map((p, i) => {
      const input = h('input', { type: 'text', placeholder: 'Your guess…', autocomplete: 'off', maxlength: 60, 'aria-label': `Guess for puzzle ${i + 1}` });
      const msg = h('div', { class: 'tiny mute' });
      const pat = h('div', { class: 'pattern' });
      const hintBtn = h('button', { class: 'btn ghost small', type: 'button' }, 'Reveal letters (+15s)');
      const submit = () => {
        const val = input.value.trim();
        if (!val) return;
        if (isMatch(val, p.a)) {
          input.value = '';
          ctx.txn('s' + i, (cur) => (cur ? undefined : { by: ctx.pid, t: ctx.now() })).then((ok) => {
            if (ok) ctx.say(`solved puzzle ${i + 1}: ${p.a[0]}`, 'win');
          });
        } else {
          msg.textContent = 'Not it. Try again!';
          msg.className = 'tiny bad';
          input.classList.add('shake');
          setTimeout(() => input.classList.remove('shake'), 400);
          ctx.say(`guessed “${val.slice(0, 40)}” for puzzle ${i + 1}`, 'miss');
          input.select();
        }
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      input.addEventListener('input', () => { msg.textContent = ''; });
      hintBtn.addEventListener('click', () => {
        ctx.set('r' + i, 1);
        ctx.penalty(15, `revealed letters for puzzle ${i + 1}`);
      });
      const who = h('div', { class: 'solver' });
      const card = h('div', { class: 'card puzzle' },
        h('div', { class: 'puzzle-top' }, h('span', { class: 'tag' }, p.cat), h('span', { class: 'num' }, `#${i + 1}`)),
        h('div', { class: 'emoji-big', 'aria-label': 'emoji clue' }, p.e),
        pat, who,
        h('div', { class: 'row' }, input, h('button', { class: 'btn small', type: 'button', onclick: submit }, 'Guess')),
        h('div', { class: 'row between' }, msg, hintBtn));
      grid.append(card);
      return { card, input, pat, who, hintBtn, msg, i };
    });
    root.append(prog, grid);

    return {
      update(state, members) {
        state = state || {};
        let solved = 0;
        cards.forEach((c) => {
          const s = state['s' + c.i];
          const revealed = state['r' + c.i];
          c.card.classList.toggle('solved', !!s);
          if (s) {
            solved++;
            const m = members.find((x) => x.pid === s.by);
            c.pat.textContent = PUZZLES[c.i].a[0];
            c.pat.className = 'answer';
            c.who.innerHTML = m ? `${avatarHTML(m.icon, 22)} <span>${m.name}</span>` : '';
            c.input.disabled = true;
            c.hintBtn.hidden = true;
            c.input.parentElement.hidden = true;
          } else {
            c.input.disabled = false;
            c.pat.textContent = revealed ? pattern(PUZZLES[c.i].a[0]) : '';
            c.pat.className = 'pattern';
            c.hintBtn.hidden = !!revealed;
            c.who.innerHTML = '';
          }
        });
        prog.querySelector('.progress-label').textContent = `${solved} solved · need ${NEED} of ${PUZZLES.length}`;
        bar.firstChild.style.width = Math.min(100, (solved / NEED) * 100) + '%';
        if (solved >= NEED) ctx.complete();
      },
    };
  },
};
