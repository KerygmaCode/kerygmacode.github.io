import { h } from '../util.js';
import { avatarHTML } from '../art.js';

// a = index of the correct option
const QS = [
  { q: 'Which country is credited with starting the tradition of decorating a Christmas tree?', o: ['Norway', 'Germany', 'England', 'The United States'], a: 1 },
  { q: 'In "The Twelve Days of Christmas," what does your true love give you on the 7th day?', o: ['Seven drummers drumming', 'Seven maids a-milking', 'Seven lords a-leaping', 'Seven swans a-swimming'], a: 3 },
  { q: 'Who is the ghost of Scrooge’s dead business partner in A Christmas Carol?', o: ['Jacob Marley', 'Bob Cratchit', 'Fezziwig', 'Tiny Tim'], a: 0 },
  { q: 'In what year did Rudolph the Red-Nosed Reindeer first appear, in a story booklet for a department store?', o: ['1925', '1939', '1949', '1955'], a: 1 },
  { q: 'In Home Alone, which city is the McCallister family flying to for Christmas?', o: ['London', 'Rome', 'Paris', 'Miami'], a: 2 },
  { q: 'Which Christmas song, sung by Bing Crosby, is often named the best-selling single of all time?', o: ['Silent Night', 'White Christmas', 'Jingle Bells', 'Winter Wonderland'], a: 1 },
  { q: 'In Japan, which fast-food chain’s fried chicken is a hugely popular Christmas meal?', o: ['KFC', 'McDonald’s', 'Subway', 'Pizza Hut'], a: 0 },
  { q: 'In the movie Elf, which of these is NOT one of Buddy’s four main food groups?', o: ['Candy', 'Candy canes', 'Syrup', 'Marshmallows'], a: 3 },
  { q: 'Add up all the gifts given across every one of the twelve days. How many gifts is that in total?', o: ['78', '144', '364', '12'], a: 2 },
  { q: 'What is the name of the town where the Whos live in How the Grinch Stole Christmas?', o: ['Whoville', 'Whoopsville', 'Who Hollow', 'North Whoville'], a: 0 },
];

export default {
  id: 'trivia',
  room: 'Cocoa Café',
  title: 'Christmas Quiz Night',
  letter: 'G',
  est: 8,
  story: 'The café owner will only hand over the next ornament if the table wins quiz night. Everyone can pick an answer and you will see each other’s votes live. Talk it out, then lock in the team’s answer. A wrong answer costs 20 seconds and that option is crossed off for everyone.',
  hints: [
    'You can change your vote at any time before you lock in. The team answer is whichever option has the most votes.',
    'If you are split, trust the person who sounds the most sure and confirm over the call.',
  ],
  init: () => ({ q: 0 }),

  mount(root, ctx) {
    const dots = h('div', { class: 'dots' });
    QS.forEach(() => dots.append(h('i')));
    const qText = h('h3', { class: 'qtext' });
    const opts = h('div', { class: 'opts' });
    const flash = h('div', { class: 'flashmsg' });
    const lock = h('button', { class: 'btn', type: 'button' }, 'Lock in team answer');
    let curQ = -1;
    const buttons = [0, 1, 2, 3].map((o) => {
      const voters = h('span', { class: 'voters' });
      const b = h('button', { type: 'button', class: 'opt' }, h('span', { class: 'olabel' }), voters);
      b.addEventListener('click', () => ctx.set(`votes/q${curQ}/${ctx.pid}`, o));
      opts.append(b);
      return { b, voters, label: b.firstChild };
    });
    lock.addEventListener('click', () => {
      const st = ctx.state() || {};
      const q = st.q || 0;
      const votes = (st.votes && st.votes['q' + q]) || {};
      const struck = (st.struck && st.struck['q' + q]) || {};
      const ids = new Set(ctx.members().map((m) => m.pid));
      const tally = [0, 0, 0, 0];
      Object.entries(votes).forEach(([pid, o]) => { if (ids.has(pid) && !struck['o' + o]) tally[o]++; });
      const best = Math.max(...tally);
      if (best <= 0) { flash.textContent = 'Pick an answer first.'; flash.className = 'flashmsg bad'; return; }
      const mine = votes[ctx.pid];
      let pick = tally.indexOf(best);
      if (mine != null && tally[mine] === best) pick = mine;
      const text = QS[q].o[pick];
      if (pick === QS[q].a) {
        ctx.txn('q', (cur) => (cur === q ? q + 1 : undefined)).then((ok) => {
          if (ok) { ctx.set('last', { q, ok: true, t: ctx.now(), text }); ctx.say(`locked in “${text}”. Correct!`, 'win'); }
        });
      } else if (!(struck['o' + pick])) {
        ctx.set(`struck/q${q}/o${pick}`, true);
        ctx.set('last', { q, ok: false, t: ctx.now(), text });
        ctx.penalty(20, `wrong trivia answer: “${text}”`);
      }
    });
    root.append(dots, h('div', { class: 'card' }, qText, opts, h('div', { class: 'row between' }, flash, lock)));
    let timer;

    return {
      update(state, members) {
        state = state || { q: 0 };
        const q = Math.min(state.q || 0, QS.length - 1);
        if (q !== curQ) { curQ = q; flash.textContent = ''; }
        const done = state.q || 0;
        [...dots.children].forEach((d, i) => { d.className = i < done ? 'done' : i === q ? 'cur' : ''; });
        qText.textContent = `${q + 1}. ${QS[q].q}`;
        const votes = (state.votes && state.votes['q' + q]) || {};
        const struck = (state.struck && state.struck['q' + q]) || {};
        buttons.forEach((bt, o) => {
          bt.label.textContent = QS[q].o[o];
          const isStruck = !!struck['o' + o];
          bt.b.disabled = isStruck;
          bt.b.classList.toggle('struck', isStruck);
          bt.b.classList.toggle('mine', votes[ctx.pid] === o && !isStruck);
          bt.voters.innerHTML = members.filter((m) => votes[m.pid] === o && !isStruck).map((m) => avatarHTML(m.icon, 26)).join('');
        });
        const last = state.last;
        const age = last ? ctx.now() - last.t : 1e9;
        if (last && age < 4500) {
          flash.textContent = last.ok ? `Correct! “${last.text}”` : `“${last.text}” was wrong. +20s`;
          flash.className = 'flashmsg ' + (last.ok ? 'good' : 'bad');
        } else if (!flash.classList.contains('bad') || !flash.textContent.startsWith('Pick')) {
          flash.textContent = ''; flash.className = 'flashmsg';
        }
        clearTimeout(timer);
        if (last && age < 4600) timer = setTimeout(() => this.update(ctx.state(), ctx.members()), 4700 - age);
        if (done >= QS.length) ctx.complete();
      },
      destroy() { clearTimeout(timer); },
    };
  },
};
