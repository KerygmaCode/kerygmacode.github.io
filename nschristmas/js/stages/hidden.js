import { h } from '../util.js';
import { HIDDEN, villageSVG, avatarHTML } from '../art.js';

export default {
  id: 'hidden',
  room: 'Snowy Square',
  title: 'The Lost Things',
  letter: 'L',
  est: 6,
  story: 'A gust of wind scattered eight things across the village square. Search the scene together and click each one when you spot it. The moment someone finds an item, everybody sees it.',
  hints: [
    'Some of the lost things are tucked into the sky, the trees, the windows, and the rooftops.',
    'Use "Point one out" for a pulse around an item that is still missing (+20s).',
  ],
  init: () => ({ started: 1 }),

  mount(root, ctx) {
    const sceneWrap = h('div', { class: 'scene-wrap', html: villageSVG() });
    const svg = sceneWrap.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    const overlay = document.createElementNS(NS, 'g');
    svg.append(overlay);
    const list = h('ul', { class: 'findlist' });
    const rows = {};
    HIDDEN.forEach((o) => {
      const li = h('li', null, h('span', { class: 'dot' }), h('span', { class: 'nm' }, o.name), h('span', { class: 'by' }));
      list.append(li);
      rows[o.id] = li;
      const hit = document.createElementNS(NS, 'circle');
      hit.setAttribute('cx', o.x); hit.setAttribute('cy', o.y); hit.setAttribute('r', o.r);
      hit.setAttribute('fill', 'transparent'); hit.setAttribute('class', 'hit'); hit.dataset.id = o.id;
      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.txn('found/' + o.id, (cur) => (cur ? undefined : { by: ctx.pid, t: ctx.now() })).then((ok) => {
          if (ok) ctx.say(`found ${o.name.toLowerCase()}`, 'win');
        });
      });
      svg.append(hit);
    });
    svg.addEventListener('click', (e) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 4); c.setAttribute('class', 'ripple');
      svg.append(c);
      setTimeout(() => c.remove(), 700);
    });
    const hintBtn = h('button', { class: 'btn ghost small', type: 'button' }, 'Point one out (+20s)');
    const count = h('div', { class: 'tiny mute' });
    hintBtn.addEventListener('click', () => {
      const st = ctx.state() || {};
      const missing = HIDDEN.filter((o) => !(st.found && st.found[o.id]));
      if (!missing.length) return;
      ctx.set('pulse', { id: missing[Math.floor(Math.random() * missing.length)].id, t: ctx.now() });
      ctx.penalty(20, 'asked for a pointer in the village');
    });
    root.append(h('div', { class: 'hidden-layout' }, sceneWrap, h('div', { class: 'card side' }, h('div', { class: 'label' }, 'Find all 8'), list, count, hintBtn)));
    let timer;

    return {
      update(state, members) {
        state = state || {};
        const found = state.found || {};
        let n = 0;
        overlay.innerHTML = '';
        HIDDEN.forEach((o) => {
          const f = found[o.id];
          const li = rows[o.id];
          li.classList.toggle('found', !!f);
          const el = svg.querySelector(`.item[data-id="${o.id}"]`);
          if (f) {
            n++;
            const m = members.find((x) => x.pid === f.by);
            li.querySelector('.by').innerHTML = m ? avatarHTML(m.icon, 20) : '';
            const ring = document.createElementNS(NS, 'circle');
            ring.setAttribute('cx', o.x); ring.setAttribute('cy', o.y); ring.setAttribute('r', o.r + 4);
            ring.setAttribute('class', 'foundring');
            overlay.append(ring);
          } else li.querySelector('.by').innerHTML = '';
          if (el) el.classList.toggle('isfound', !!f);
        });
        const pl = state.pulse;
        if (pl && ctx.now() - pl.t < 8000 && !found[pl.id]) {
          const o = HIDDEN.find((x) => x.id === pl.id);
          const pr = document.createElementNS(NS, 'circle');
          pr.setAttribute('cx', o.x); pr.setAttribute('cy', o.y); pr.setAttribute('r', 26); pr.setAttribute('class', 'pulsering');
          overlay.append(pr);
          clearTimeout(timer);
          timer = setTimeout(() => this.update(ctx.state(), ctx.members()), 8100 - (ctx.now() - pl.t));
        }
        count.textContent = `${n} of ${HIDDEN.length} found`;
        if (n === HIDDEN.length) ctx.complete();
      },
      destroy() { clearTimeout(timer); },
    };
  },
};
