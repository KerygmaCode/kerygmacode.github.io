import { h } from '../util.js';
import { avatarHTML } from '../art.js';

const N = 5;
const BULBS = ['#E24B4A', '#F2C14E', '#2F9E5B', '#378ADD', '#D4537E'];
const neighbors = (c) => {
  const r = Math.floor(c / N), k = c % N;
  const out = [c];
  if (r > 0) out.push(c - N);
  if (r < N - 1) out.push(c + N);
  if (k > 0) out.push(c - 1);
  if (k < N - 1) out.push(c + 1);
  return out;
};
const flip = (str, c) => {
  const a = str.split('');
  neighbors(c).forEach((i) => { a[i] = a[i] === '1' ? '0' : '1'; });
  return a.join('');
};

export default {
  id: 'lights',
  room: 'Lantern Lane',
  title: 'Light the Village Tree',
  letter: 'N',
  est: 5,
  story: "The village tree has gone dark. Every bulb is wired to its neighbors, so pressing one bulb also flips the ones above, below, and beside it. Work together to turn all 25 bulbs on. Everyone is clicking the same tree.",
  hints: [
    'Press the same bulb twice and it cancels out, so you never need to press any bulb more than once.',
    'Try the "Show me a bulb" button below the tree. It points at a bulb that is still part of a solution (+20s).',
  ],
  init(r) {
    let sol;
    let grid;
    do {
      const cells = new Set();
      while (cells.size < 6) cells.add(Math.floor(r() * N * N));
      sol = Array(N * N).fill('0');
      grid = '1'.repeat(N * N);
      cells.forEach((c) => { sol[c] = '1'; grid = flip(grid, c); });
      sol = sol.join('');
    } while (!grid.includes('0'));
    return { grid, sol, press: '0'.repeat(N * N), moves: 0 };
  },

  mount(root, ctx) {
    const board = h('div', { class: 'lights' });
    const cells = [];
    for (let c = 0; c < N * N; c++) {
      const b = h('button', { type: 'button', class: 'bulb', 'aria-label': `Bulb ${c + 1}`, style: { '--col': BULBS[(Math.floor(c / N) + (c % N)) % BULBS.length] } },
        h('span', { class: 'glass' }), h('span', { class: 'who' }));
      b.addEventListener('click', () => {
        ctx.txn('', (cur) => {
          if (!cur || !cur.grid) return undefined;
          const press = cur.press.split('');
          press[c] = press[c] === '1' ? '0' : '1';
          return { ...cur, grid: flip(cur.grid, c), press: press.join(''), moves: (cur.moves || 0) + 1, last: { c, by: ctx.pid, t: ctx.now() } };
        });
      });
      board.append(b);
      cells.push(b);
    }
    const counter = h('div', { class: 'tiny mute center' });
    const hintBtn = h('button', { class: 'btn ghost small', type: 'button' }, 'Show me a bulb (+20s)');
    hintBtn.addEventListener('click', () => {
      const st = ctx.state();
      if (!st) return;
      const need = [];
      for (let i = 0; i < N * N; i++) if (st.sol[i] !== st.press[i]) need.push(i);
      if (!need.length) return;
      ctx.set('hint', { c: need[Math.floor(Math.random() * need.length)], t: ctx.now() });
      ctx.penalty(20, 'asked for a bulb hint');
    });
    let timer;
    root.append(h('div', { class: 'lights-wrap' }, board), h('div', { class: 'row between' }, counter, hintBtn));

    return {
      update(state, members) {
        if (!state || !state.grid) return;
        let on = 0;
        const now = ctx.now();
        cells.forEach((b, i) => {
          const lit = state.grid[i] === '1';
          if (lit) on++;
          b.classList.toggle('on', lit);
          const last = state.last;
          const recent = last && last.c === i && now - last.t < 2500;
          const m = recent && members.find((x) => x.pid === last.by);
          b.querySelector('.who').innerHTML = m ? avatarHTML(m.icon, 22) : '';
          b.classList.toggle('flash', !!recent);
          const hint = state.hint;
          b.classList.toggle('pulse', !!(hint && hint.c === i && now - hint.t < 10000 && state.sol[i] !== state.press[i]));
        });
        counter.textContent = `${on} of ${N * N} bulbs lit · ${state.moves || 0} presses so far`;
        clearTimeout(timer);
        timer = setTimeout(() => this.update(ctx.state(), ctx.members()), 2600);
        if (on === N * N) ctx.complete();
      },
      destroy() { clearTimeout(timer); },
    };
  },
};
