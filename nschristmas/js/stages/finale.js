import { h, norm, shuffle } from '../util.js';
import { treeSVG, globeBig, avatarHTML } from '../art.js';

export const WORD = 'JINGLE';

export default {
  id: 'finale',
  room: 'The Heart of the Globe',
  title: 'Shake the Globe',
  letter: '★',
  est: 4,
  story: 'All six ornaments are hanging on the tree. Unscramble the letters to speak the magic word, then everyone shake the globe at the same time to break free!',
  hints: [
    'The word follows "bells" in a very famous song: "___ bells, ___ bells, ___ all the way."',
    'The word is JINGLE.',
  ],
  init: (r) => ({ order: shuffle([0, 1, 2, 3, 4, 5], r).join('') }),

  mount(root, ctx) {
    const treeBox = h('div', { class: 'tree-box' });
    const input = h('input', { type: 'text', maxlength: 8, placeholder: 'Magic word', autocomplete: 'off', class: 'wordin', 'aria-label': 'The magic word' });
    const msg = h('div', { class: 'tiny mute center' });
    const go = h('button', { class: 'btn', type: 'button' }, 'Speak the word');
    const wordPanel = h('div', { class: 'card center' }, h('div', { class: 'label' }, 'Unscramble the six ornaments'), treeBox, h('div', { class: 'row center' }, input, go), msg);
    const globe = h('div', { class: 'globe-shake', html: globeBig() });
    const shakeBtn = h('button', { class: 'btn big', type: 'button' }, 'SHAKE!');
    const shakeInfo = h('div', { class: 'shake-people' });
    const shakeMsg = h('div', { class: 'tiny mute center' });
    const shakePanel = h('div', { class: 'card center' }, h('div', { class: 'label' }, 'Everyone shake the globe'), globe, shakeBtn, shakeInfo, shakeMsg);
    const submit = () => {
      if (norm(input.value) === norm(WORD)) ctx.set('word', 1);
      else { msg.textContent = 'That is not it. Look at the letters on the tree.'; msg.className = 'tiny bad center'; input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 400); }
    };
    go.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    shakeBtn.addEventListener('click', () => {
      ctx.set('shake/' + ctx.pid, ctx.now());
      globe.classList.remove('go'); void globe.offsetWidth; globe.classList.add('go');
    });
    root.append(wordPanel, shakePanel);

    return {
      update(state, members) {
        state = state || {};
        if (state.order && !treeBox.dataset.done) {
          const letters = state.order.split('').map((i) => WORD[Number(i)]);
          treeBox.innerHTML = treeSVG(letters);
          treeBox.dataset.done = 1;
        }
        const solved = !!state.word;
        wordPanel.hidden = solved;
        shakePanel.hidden = !solved;
        if (!solved) return;
        const shakes = state.shake || {};
        const active = members.filter((m) => m.active);
        const need = active.length ? active : members;
        const done = need.filter((m) => shakes[m.pid]);
        shakeInfo.innerHTML = members.map((m) => `<span class="sk ${shakes[m.pid] ? 'yes' : ''}">${avatarHTML(m.icon, 34)}<i>${m.name}</i></span>`).join('');
        shakeMsg.textContent = `${done.length} of ${need.length} teammates have shaken the globe`;
        shakeBtn.disabled = !!shakes[ctx.pid];
        shakeBtn.textContent = shakes[ctx.pid] ? 'Shaken!' : 'SHAKE!';
        if (need.length && done.length >= need.length) ctx.complete();
      },
    };
  },
};
