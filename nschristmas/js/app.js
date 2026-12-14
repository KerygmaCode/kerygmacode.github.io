import { CONFIG } from './config.js';
import * as store from './store.js';
import { h, fmt, uid, shuffle, rng, safeLS, safeSS } from './util.js';
import { ICONS, avatarHTML, logoSVG, ROOM_ICONS } from './art.js';
import { STAGES } from './stages/index.js';

const ROOM = ((new URLSearchParams(location.search).get('room') || 'main').replace(/[^a-z0-9_-]/gi, '').slice(0, 24)) || 'main';
const B = `nsx/${ROOM}`;
const rootEl = document.getElementById('app');
const TEAM_NAMES = ['Team Jingle', 'Team Frosty', 'Team Mistletoe', 'Team Rudolph', 'Team Cocoa', 'Team Tinsel', 'Team Nutcracker', 'Team Gingerbread', 'Team Snowflake', 'Team Candy Cane'];
const TEAM_COLORS = ['#E24B4A', '#2F9E5B', '#F2C14E', '#378ADD', '#D4537E', '#7F77DD', '#1D9E75', '#EF9F27', '#85B7EB', '#F0997B'];
const ACTIVE_MS = 25000;

// Identity lives in localStorage (so a refresh or a closed tab rejoins as the same person).
// In demo mode it lives in sessionStorage instead, so each browser tab is its own player.
let pid = null;
let kv = safeLS;

const S = {
  meta: null, players: {}, teams: {}, play: {},
  host: false,
  loaded: new Set(), viewKey: null, api: null, lastBanner: 0,
};

// ── helpers ────────────────────────────────────────────────
const now = () => store.now();
const hash = (str) => { let x = 2166136261; for (const c of str) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
const me = () => S.players[pid] || null;
const playersArr = () => Object.entries(S.players).map(([id, p]) => ({ pid: id, ...p })).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0) || a.pid.localeCompare(b.pid));
const teamsArr = () => Object.entries(S.teams).map(([id, t]) => ({ id, ...t })).sort((a, b) => (a.order || 0) - (b.order || 0));
const members = (tid) => playersArr().filter((p) => p.team === tid).map((p) => ({ ...p, active: now() - (p.seen || 0) < ACTIVE_MS }));
const phase = () => {
  const m = S.meta;
  if (!m || !m.phase) return 'lobby';
  if (m.phase === 'playing' && m.endsAt && now() > m.endsAt) return 'ended';
  return m.phase;
};
const teamOf = (tid) => S.teams[tid] ? { id: tid, ...S.teams[tid] } : null;
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

async function pushFeed(tid, msg, kind) {
  const p = me();
  await store.push(`${B}/feed/${tid}`, { t: now(), pid, msg, kind: kind || '', n: p ? p.name : '', i: p ? p.icon : '' });
}
const addPenalty = (tid, sec) => store.txn(`${B}/play/${tid}/penalty`, (c) => (c || 0) + sec);
const advance = (tid, from) => store.txn(`${B}/play/${tid}`, (cur) => {
  if (!cur || cur.stage >= STAGES.length) return undefined;
  if (from != null && cur.stage !== from) return undefined;
  const n = { ...cur, stage: cur.stage + 1, stageAt: store.now() };
  if (n.stage >= STAGES.length) n.finishedAt = store.now();
  return n;
});

function standings() {
  const startedAt = S.meta && S.meta.startedAt;
  return teamsArr().filter((t) => S.play[t.id]).map((t) => {
    const p = S.play[t.id];
    const done = !!p.finishedAt;
    return { t, stage: p.stage || 0, done, penalty: p.penalty || 0, at: p.stageAt || 0, time: done ? (p.finishedAt - startedAt) / 1000 + (p.penalty || 0) : null };
  }).sort((a, b) => (a.done !== b.done ? (a.done ? -1 : 1) : a.done ? a.time - b.time : (b.stage - a.stage) || (a.at - b.at)));
}

function standingsEl(myTid, big) {
  const wrap = h('ol', { class: 'standings' + (big ? ' big' : '') });
  const rows = standings();
  if (!rows.length) wrap.append(h('li', { class: 'tiny mute' }, 'No teams yet.'));
  rows.forEach((r, i) => {
    const pips = h('span', { class: 'pips' }, STAGES.map((_, k) => h('i', { class: k < r.stage ? 'on' : k === r.stage && !r.done ? 'cur' : '' })));
    wrap.append(h('li', { class: r.t.id === myTid ? 'mine' : '' },
      h('span', { class: 'rank' }, r.done ? ['🥇', '🥈', '🥉'][i] || i + 1 : i + 1),
      h('span', { class: 'tdot', style: { background: r.t.color } }),
      h('span', { class: 'tname' }, r.t.name),
      pips,
      h('span', { class: 'ttime' }, r.done ? fmt(r.time) : `Room ${Math.min(r.stage + 1, STAGES.length)}/${STAGES.length}`)));
  });
  return wrap;
}

function toast(text) {
  const t = h('div', { class: 'toast', role: 'status' }, h('b', null, 'Message from the organizer'), h('span', null, text));
  document.body.append(t);
  setTimeout(() => t.classList.add('out'), 14000);
  setTimeout(() => t.remove(), 14600);
}

// ── profile form (join + edit) ─────────────────────────────
function profileForm(initial, label, onSubmit) {
  let icon = initial.icon || ICONS[Math.floor(Math.random() * ICONS.length)].id;
  const name = h('input', { type: 'text', maxlength: 20, placeholder: 'Your first name', value: initial.name || '', autocomplete: 'nickname', 'aria-label': 'Your name' });
  const err = h('div', { class: 'tiny bad' });
  const picks = ICONS.map((i) => {
    const b = h('button', { type: 'button', class: 'pick', 'aria-label': i.label, 'aria-pressed': 'false', html: avatarHTML(i.id, 56) + `<span>${i.label}</span>` });
    b.addEventListener('click', () => { icon = i.id; paint(); });
    return { b, id: i.id };
  });
  function paint() { picks.forEach(({ b, id }) => { b.classList.toggle('sel', id === icon); b.setAttribute('aria-pressed', id === icon); }); }
  paint();
  const form = h('form', { class: 'profile' },
    h('label', { class: 'label' }, 'Your name', name),
    h('div', { class: 'label' }, 'Pick your Christmas character'),
    h('div', { class: 'picks' }, picks.map((p) => p.b)),
    err,
    h('button', { class: 'btn big', type: 'submit' }, label));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = name.value.trim().replace(/\s+/g, ' ');
    if (!n) { err.textContent = 'Enter your name so your team knows who you are.'; name.focus(); return; }
    err.textContent = '';
    onSubmit({ name: n, icon });
  });
  return form;
}

function brandHeader(sub) {
  return h('header', { class: 'brand' }, h('span', { class: 'logo', html: logoSVG(54) }), h('div', null, h('h1', null, CONFIG.EVENT_TITLE), h('p', { class: 'mute' }, sub || 'A Christmas escape room for the team')));
}
function modeNote() {
  return store.mode === 'demo' ? h('div', { class: 'demo-note' }, 'Demo mode: Firebase is not set up yet, so this only syncs between tabs of this one browser. See README.md to go live.') : null;
}

// ── JOIN ────────────────────────────────────────────────────
function viewJoin() {
  const pinIn = h('input', { type: 'password', placeholder: 'Organizer PIN', autocomplete: 'off', 'aria-label': 'Organizer PIN' });
  const pinErr = h('div', { class: 'tiny bad' });
  const pinRow = h('form', { class: 'pinrow', hidden: true }, pinIn, h('button', { class: 'btn small', type: 'submit' }, 'Sign in'), pinErr);
  pinRow.addEventListener('submit', (e) => {
    e.preventDefault();
    if (pinIn.value === CONFIG.ORGANIZER_PIN) { kv.set('nsx-host', '1'); S.host = true; render(); } else pinErr.textContent = 'That PIN is not right.';
  });
  const form = profileForm({ name: safeLS.get('nsx-name') || '' }, 'Join the party', async ({ name, icon }) => {
    safeLS.set('nsx-name', name);
    await store.set(`${B}/players/${pid}`, { name, icon, team: null, joinedAt: now(), seen: now() });
  });
  const el = h('div', { class: 'wrap narrow' }, brandHeader(), modeNote(),
    h('section', { class: 'card hero' },
      h('p', null, 'You and your team have been shrunk and trapped inside a magical snow globe. Solve the village’s puzzles to collect six ornaments, then shake your way out before the snow settles.'),
      h('p', { class: 'mute' }, 'Pick a name and a character. Your organizer will put you on a team when everyone has joined.')),
    h('section', { class: 'card' }, form),
    h('p', { class: 'center tiny' }, h('a', { href: '#', onclick: (e) => { e.preventDefault(); pinRow.hidden = !pinRow.hidden; if (!pinRow.hidden) pinIn.focus(); } }, 'Organizer sign-in'), pinRow));
  return { el };
}

// ── LOBBY ───────────────────────────────────────────────────
function viewLobby() {
  const dyn = h('div');
  const editBox = h('div', { class: 'card', hidden: true });
  const el = h('div', { class: 'wrap narrow' }, brandHeader('Waiting room'), modeNote(), dyn, editBox);
  const api = {
    el,
    update() {
      const p = me();
      const team = p.team && teamOf(p.team);
      dyn.innerHTML = '';
      dyn.append(
        h('section', { class: 'card center' },
          h('div', { html: avatarHTML(p.icon, 96) }),
          h('h2', null, `Welcome, ${p.name}!`),
          team ? h('p', null, 'You are on ', h('b', { style: { color: team.color } }, team.name), '. Your teammates:') : h('p', { class: 'mute' }, 'Waiting for the organizer to put you on a team…'),
          team ? h('div', { class: 'roster' }, members(team.id).map((m) => h('span', { class: 'chip' + (m.pid === pid ? ' me' : ''), html: avatarHTML(m.icon, 30) + `<i>${m.name}</i>` }))) : null,
          h('button', { class: 'btn ghost small', type: 'button', onclick: () => { editBox.hidden = !editBox.hidden; } }, 'Change my name or character')),
        h('section', { class: 'card' },
          h('div', { class: 'label' }, `Everyone who has joined (${playersArr().length})`),
          h('div', { class: 'roster' }, playersArr().map((m) => h('span', { class: 'chip', html: avatarHTML(m.icon, 30) + `<i>${m.name}</i>` })))),
        h('p', { class: 'center mute tiny' }, 'Keep this tab open. The game starts for everyone at once.'));
      if (!editBox.dataset.ready) {
        editBox.append(profileForm(p, 'Save', async ({ name, icon }) => { safeLS.set('nsx-name', name); await store.update(`${B}/players/${pid}`, { name, icon }); editBox.hidden = true; }));
        editBox.dataset.ready = 1;
      }
    },
  };
  return api;
}

function viewWait() {
  const dyn = h('div');
  return {
    el: h('div', { class: 'wrap narrow' }, brandHeader('The game is on'), dyn),
    update() {
      dyn.innerHTML = '';
      dyn.append(h('section', { class: 'card center' }, h('h2', null, 'Hang tight!'), h('p', null, 'The game has started, and you are not on a team yet. Ask your organizer to add you to one. This page will switch over by itself.')), h('section', { class: 'card' }, h('div', { class: 'label' }, 'Standings'), standingsEl(null)));
    },
  };
}

// ── HOST (organizer console) ────────────────────────────────
async function addTeam() {
  const used = new Set(teamsArr().map((t) => t.name));
  const name = TEAM_NAMES.find((n) => !used.has(n)) || `Team ${teamsArr().length + 1}`;
  const idx = teamsArr().length;
  const id = 't' + uid(5);
  await store.set(`${B}/teams/${id}`, { name, color: TEAM_COLORS[idx % TEAM_COLORS.length], order: Date.now() });
  return id;
}
async function autoAssign(k) {
  k = Math.max(1, Math.min(10, k | 0));
  const ts = teamsArr();
  const ids = ts.slice(0, k).map((t) => t.id);
  for (const t of ts.slice(k)) await store.remove(`${B}/teams/${t.id}`);
  while (ids.length < k) ids.push(await addTeam());
  const upd = {};
  shuffle(playersArr()).forEach((p, i) => { upd[`${p.pid}/team`] = ids[i % k]; });
  if (Object.keys(upd).length) await store.update(`${B}/players`, upd);
}
async function startGame() {
  const withPlayers = teamsArr().filter((t) => members(t.id).length);
  if (!withPlayers.length) { alert('Create at least one team and put players on it first.'); return; }
  const unassigned = playersArr().filter((p) => !p.team || !S.teams[p.team]).length;
  if (unassigned && !confirm(`${unassigned} player(s) are not on a team and will have to wait. Start anyway?`)) return;
  const startedAt = now() + 12000;
  const upd = {};
  for (const t of withPlayers) {
    const r = rng(hash(t.id + startedAt));
    const sts = {};
    STAGES.forEach((s) => { sts[s.id] = s.init(r); });
    upd[`play/${t.id}`] = { stage: 0, stageAt: startedAt, penalty: 0 };
    upd[`st/${t.id}`] = sts;
    upd[`feed/${t.id}`] = null;
  }
  upd.meta = { phase: 'playing', startedAt, endsAt: startedAt + CONFIG.TIME_LIMIT_MIN * 60000 };
  await store.update(B, upd);
}

function viewHost() {
  const joinUrl = location.origin + location.pathname.replace(/index\.html$/, '') + (ROOM === 'main' ? '' : `?room=${ROOM}`);
  const statusBox = h('div', { class: 'card' });
  const teamsBox = h('div');
  const monitor = h('div', { class: 'card', hidden: true });
  const bcIn = h('input', { type: 'text', maxlength: 140, placeholder: 'Message to every player, e.g. "15 minutes left!"', 'aria-label': 'Broadcast message' });
  const bcBtn = h('button', { class: 'btn small', type: 'button' }, 'Send to everyone');
  bcBtn.addEventListener('click', async () => { const t = bcIn.value.trim(); if (!t) return; await store.set(`${B}/meta/banner`, { text: t, t: now() }); bcIn.value = ''; });
  const bcBox = h('div', { class: 'card', hidden: true }, h('div', { class: 'label' }, 'Broadcast'), h('div', { class: 'row' }, bcIn, bcBtn));
  const teamCount = h('input', { type: 'number', min: 1, max: 10, value: 3, class: 'num', 'aria-label': 'Number of teams' });
  let sig = '';
  let lastPhase = phase();
  const el = h('div', { class: 'wrap' },
    h('div', { class: 'row between' }, brandHeader('Organizer console'), h('button', { class: 'btn ghost small', type: 'button', onclick: () => { kv.del('nsx-host'); S.host = false; render(); } }, 'Sign out')),
    modeNote(), statusBox, bcBox, monitor, teamsBox);

  function playerRow(p, tid) {
    const opts = [h('option', { value: '' }, tid ? 'Move to…' : 'Assign to…'), ...teamsArr().filter((t) => t.id !== tid).map((t) => h('option', { value: t.id }, t.name))];
    if (tid) opts.push(h('option', { value: '__none' }, 'Unassign'));
    const sel = h('select', { 'aria-label': `Team for ${p.name}` }, opts);
    sel.addEventListener('change', () => {
      const v = sel.value;
      if (v) store.set(`${B}/players/${p.pid}/team`, v === '__none' ? null : v);
    });
    return h('div', { class: 'prow', 'data-pid': p.pid }, h('span', { class: 'pdot' }), h('span', { html: avatarHTML(p.icon, 30) }), h('span', { class: 'pname' }, p.name),
      sel, h('button', { class: 'x', type: 'button', title: 'Remove player', 'aria-label': `Remove ${p.name}`, onclick: () => { if (confirm(`Remove ${p.name} from the game?`)) store.remove(`${B}/players/${p.pid}`); } }, '×'));
  }

  function drawStatus() {
    const ph = phase();
    statusBox.innerHTML = '';
    const ps = playersArr();
    statusBox.append(
      h('div', { class: 'row between wrapit' },
        h('div', null, h('div', { class: 'label' }, 'Players join at'), h('div', { class: 'urlrow' }, h('code', null, joinUrl), h('button', { class: 'btn ghost small', type: 'button', onclick: (e) => { navigator.clipboard && navigator.clipboard.writeText(joinUrl); e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy link'; }, 1500); } }, 'Copy link'))),
        h('div', { class: 'stat' }, h('b', null, ps.length), ' joined · ', h('b', null, teamsArr().length), ' teams')),
      h('div', { class: 'row wrapit gap' },
        ph === 'lobby' ? [
          h('button', { class: 'btn', type: 'button', onclick: startGame }, 'Start the game'),
          h('span', { class: 'tiny mute' }, 'A 10-second countdown starts for every team at the same moment.'),
        ] : [
          h('span', { class: 'stat' }, ph === 'playing' ? 'Game in progress' : 'Game over'),
          ph === 'playing' ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if (confirm('End the game now for everyone?')) store.set(`${B}/meta/phase`, 'ended'); } }, 'End game') : null,
          h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if (confirm('Reset to the waiting room? Team progress will be erased but players and teams are kept.')) store.update(B, { meta: { phase: 'lobby' }, play: null, st: null, feed: null }); } }, 'Reset to waiting room'),
        ],
        h('button', { class: 'btn ghost small danger', type: 'button', onclick: () => { if (confirm('Wipe EVERYTHING, including all players and teams?')) store.remove(B); } }, 'Wipe all')));
  }

  function drawTeams() {
    teamsBox.innerHTML = '';
    const ps = playersArr();
    const ph = phase();
    const unassigned = ps.filter((p) => !p.team || !S.teams[p.team]);
    const tools = h('div', { class: 'card row wrapit gap' },
      h('button', { class: 'btn small', type: 'button', onclick: addTeam }, '+ Add team'),
      h('span', { class: 'tiny mute' }, 'or shuffle everyone into'), teamCount, h('span', { class: 'tiny mute' }, 'teams'),
      h('button', { class: 'btn small', type: 'button', onclick: () => { if (ph === 'lobby' || confirm('This reshuffles players mid-game. Continue?')) autoAssign(Number(teamCount.value)); } }, 'Shuffle'));
    const grid = h('div', { class: 'teamgrid' });
    teamsArr().forEach((t) => {
      const ms = ps.filter((p) => p.team === t.id);
      grid.append(h('section', { class: 'card team', style: { '--tc': t.color } },
        h('div', { class: 'row between' },
          h('h3', null, h('span', { class: 'tdot', style: { background: t.color } }), t.name, h('span', { class: 'mute tiny' }, ` · ${ms.length}`)),
          h('span', null,
            h('button', { class: 'btn ghost small', type: 'button', onclick: () => { const n = prompt('Team name', t.name); if (n && n.trim()) store.set(`${B}/teams/${t.id}/name`, n.trim().slice(0, 24)); } }, 'Rename'),
            h('button', { class: 'x', type: 'button', title: 'Delete team', 'aria-label': `Delete ${t.name}`, onclick: async () => { if (!confirm(`Delete ${t.name}? Its players become unassigned.`)) return; const u = {}; ms.forEach((m) => { u[`${m.pid}/team`] = null; }); if (Object.keys(u).length) await store.update(`${B}/players`, u); store.remove(`${B}/teams/${t.id}`); } }, '×'))),
        ms.length ? ms.map((m) => playerRow(m, t.id)) : h('p', { class: 'tiny mute' }, 'No players yet.')));
    });
    teamsBox.append(tools, grid, h('section', { class: 'card' }, h('h3', null, `Unassigned (${unassigned.length})`), unassigned.length ? unassigned.map((m) => playerRow(m, null)) : h('p', { class: 'tiny mute' }, ps.length ? 'Everyone is on a team.' : 'Waiting for players to join. Share the link above.')));
  }

  function drawMonitor() {
    const ph = phase();
    monitor.hidden = ph === 'lobby';
    bcBox.hidden = ph === 'lobby';
    if (ph === 'lobby') return;
    monitor.innerHTML = '';
    monitor.append(h('div', { class: 'row between' }, h('h3', null, 'Live race'), h('span', { class: 'tiny mute timer-h' })), standingsEl(null));
    const ctl = h('div', { class: 'ctl' });
    standings().forEach((r) => {
      ctl.append(h('div', { class: 'ctlrow' },
        h('span', { class: 'tdot', style: { background: r.t.color } }), h('b', null, r.t.name),
        h('span', { class: 'tiny mute' }, r.done ? `Escaped · +${fmt(r.penalty)} penalties` : `${STAGES[Math.min(r.stage, STAGES.length - 1)].room} · +${fmt(r.penalty)} penalties`),
        h('span', { class: 'grow' }),
        !r.done ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if (confirm(`Skip ${r.t.name} past ${STAGES[r.stage].room}?`)) advance(r.t.id, r.stage); } }, 'Skip room') : null,
        h('button', { class: 'btn ghost small', type: 'button', onclick: () => addPenalty(r.t.id, 60) }, '+60s'),
        h('button', { class: 'btn ghost small', type: 'button', onclick: () => addPenalty(r.t.id, -60) }, '−60s')));
    });
    monitor.append(h('div', { class: 'label' }, 'Per-team controls'), ctl);
  }

  const api = {
    el,
    update() {
      const s = JSON.stringify([playersArr().map((p) => [p.pid, p.name, p.icon, p.team]), S.teams, phase(), S.play, S.meta && S.meta.endsAt]);
      if (s === sig) return;
      sig = s;
      lastPhase = phase();
      drawStatus(); drawMonitor(); drawTeams();
    },
    tick() {
      el.querySelectorAll('.prow').forEach((r) => {
        const p = S.players[r.dataset.pid];
        r.classList.toggle('off', !p || now() - (p.seen || 0) > ACTIVE_MS);
      });
      const t = el.querySelector('.timer-h');
      if (t && S.meta && S.meta.startedAt) t.textContent = 'Elapsed ' + fmt((now() - S.meta.startedAt) / 1000) + ' of ' + CONFIG.TIME_LIMIT_MIN + ':00';
      if (phase() !== lastPhase) api.update();
    },
  };
  return api;
}

// ── GAME (team view) ────────────────────────────────────────
function viewGame(tid) {
  const team = () => teamOf(tid);
  let st = null;     // team state tree
  let feed = {};
  let mounted = -1, stageApi = null, stageRoot = null;
  const lastAct = {};
  const unsubs = [];

  const presence = h('div', { class: 'presence' });
  const timerEl = h('span', { class: 'timer' });
  const penEl = h('span', { class: 'pen tiny' });
  const orns = h('div', { class: 'orns' }, STAGES.slice(0, 6).map((s) => h('span', { class: 'orn', 'data-i': STAGES.indexOf(s) }, '?')));
  const teamBadge = h('span', { class: 'teambadge' });
  const top = h('header', { class: 'topbar' }, h('span', { class: 'logo', html: logoSVG(40) }), teamBadge, presence, h('span', { class: 'grow' }), orns, h('div', { class: 'clock' }, timerEl, penEl));
  const stageHead = h('div', { class: 'stage-head' });
  const hintBox = h('div', { class: 'hintbox' });
  const stageBody = h('div', { class: 'stage-body' });
  const stageSec = h('section', { class: 'stage' }, stageHead, hintBox, stageBody);
  const standBox = h('div');
  const feedBox = h('div', { class: 'card' }, h('div', { class: 'label' }, 'Team activity'));
  const feedList = h('ul', { class: 'feed' });
  feedBox.append(feedList);
  const count = h('div', { class: 'countdown', hidden: true });
  const el = h('div', { class: 'game' }, top, h('main', { class: 'layout' }, stageSec, h('aside', null, h('div', { class: 'card' }, h('div', { class: 'label' }, 'Race standings'), standBox), feedBox)), count);

  unsubs.push(store.on(`${B}/st/${tid}`, (v) => { st = v; api.onState(); }));
  unsubs.push(store.on(`${B}/feed/${tid}`, (v) => { feed = v || {}; drawFeed(); }));

  function stageIndex() { const p = S.play[tid]; return p ? p.stage || 0 : 0; }

  function makeCtx(stage) {
    const path = (sub) => `${B}/st/${tid}/${stage.id}` + (sub ? '/' + sub : '');
    return {
      pid, tid,
      now,
      members: () => members(tid),
      myIndex: () => members(tid).findIndex((m) => m.pid === pid),
      state: () => (st && st[stage.id]) || null,
      set: (sub, val) => store.set(path(sub), val),
      update: (obj) => store.update(path(''), obj),
      txn: (sub, fn) => store.txn(path(sub), fn),
      say: (msg, kind) => pushFeed(tid, msg, kind),
      penalty: (sec, why) => { addPenalty(tid, sec); pushFeed(tid, `${why} (+${sec}s)`, 'pen'); },
      complete: () => { const i = STAGES.indexOf(stage); advance(tid, i).then((ok) => { if (ok) pushFeed(tid, `finished ${stage.room}!`, 'win'); }); },
    };
  }

  function mountStage(i) {
    if (stageApi && stageApi.destroy) stageApi.destroy();
    stageApi = null; stageBody.innerHTML = '';
    mounted = i;
    drawHead();
    if (i >= STAGES.length) { drawResults(); return; }
    const stage = STAGES[i];
    stageRoot = h('div', { class: 'stage-inner' });
    stageBody.append(stageRoot);
    stageApi = stage.mount(stageRoot, makeCtx(stage));
    pushStageState();
  }

  function pushStageState() {
    if (!stageApi || mounted >= STAGES.length) return;
    stageApi.update((st && st[STAGES[mounted].id]) || null, members(tid));
  }

  function drawHead() {
    const i = mounted;
    stageHead.innerHTML = ''; hintBox.innerHTML = '';
    if (i >= STAGES.length) { stageHead.append(h('h2', null, 'You escaped the snow globe!')); return; }
    const s = STAGES[i];
    const hints = (S.play[tid] && S.play[tid].hints && S.play[tid].hints[s.id]) || 0;
    stageHead.append(
      h('div', { class: 'roomicon', html: ROOM_ICONS[s.id] || '' }),
      h('div', { class: 'grow' }, h('div', { class: 'kicker' }, `Room ${i + 1} of ${STAGES.length} · about ${s.est} min`), h('h2', null, s.room + ': ' + s.title), h('p', { class: 'story' }, s.story)),
      h('button', { class: 'btn ghost small', type: 'button', disabled: hints >= s.hints.length, onclick: async () => { await store.txn(`${B}/play/${tid}/hints/${s.id}`, (c) => (c || 0) < s.hints.length ? (c || 0) + 1 : undefined); addPenalty(tid, 30); pushFeed(tid, `asked for a hint in ${s.room} (+30s)`, 'pen'); } }, hints >= s.hints.length ? 'No more hints' : 'Hint (+30s)'));
    s.hints.slice(0, hints).forEach((t, k) => hintBox.append(h('div', { class: 'hint' }, h('b', null, `Hint ${k + 1}: `), t)));
  }

  function drawResults() {
    stageBody.innerHTML = '';
    const rows = standings();
    const i = rows.findIndex((r) => r.t.id === tid);
    const r = rows[i];
    stageBody.append(h('div', { class: 'card center results' },
      h('div', { class: 'trophy' }, i === 0 ? '🏆' : '❄️'),
      h('h3', null, r && r.done ? `You escaped in ${fmt(r.time)}` : 'Escaping…'),
      h('p', { class: 'mute' }, r && r.done ? `${fmt((r.time - r.penalty))} on the clock plus ${fmt(r.penalty)} in penalties. ${i === 0 ? 'Fastest so far!' : `Currently #${i + 1}.`}` : ''),
      h('div', { class: 'ornrow' }, 'JINGLE'.split('').map((c) => h('span', { class: 'orn on' }, c))),
      h('p', null, 'Other teams are still racing. Cheer them on over the call!')));
  }

  function drawFeed() {
    feedList.innerHTML = '';
    const items = Object.values(feed).sort((a, b) => b.t - a.t).slice(0, 40);
    items.forEach((f) => {
      lastAct[f.pid] = Math.max(lastAct[f.pid] || 0, f.t);
      feedList.append(h('li', { class: f.kind || '' }, h('span', { html: avatarHTML(f.i || 'santa', 22) }), h('span', null, h('b', null, f.n || 'Someone'), ' ', f.msg)));
    });
    if (!items.length) feedList.append(h('li', { class: 'tiny mute' }, 'Everything your team does shows up here.'));
  }

  function drawPresence() {
    presence.innerHTML = '';
    members(tid).forEach((m) => presence.append(h('span', { class: 'pres' + (m.active ? '' : ' off') + (now() - (lastAct[m.pid] || 0) < 2500 ? ' act' : '') + (m.pid === pid ? ' me' : ''), 'data-pid': m.pid, title: m.name + (m.active ? '' : ' (offline)'), html: avatarHTML(m.icon, 34) + `<i>${m.name}</i>` })));
  }

  function showOrnament(fromIdx) {
    const s = STAGES[fromIdx];
    if (!s) return;
    const ov = h('div', { class: 'ornament-pop' }, h('div', { class: 'op-card' }, h('div', { class: 'op-letter' }, s.letter), h('h3', null, fromIdx < 6 ? 'Ornament found!' : 'The globe is free!'), h('p', null, `${s.room} solved.`), h('button', { class: 'btn small', type: 'button', onclick: () => ov.remove() }, 'Onward')));
    stageSec.append(ov);
    setTimeout(() => ov.remove(), 4200);
  }

  const api = {
    el,
    onState() { pushStageState(); },
    update() {
      const t = team();
      if (!t) return;
      const idx = stageIndex();
      teamBadge.textContent = t.name; teamBadge.style.setProperty('--tc', t.color);
      if (idx !== mounted) {
        const prev = mounted;
        mountStage(idx);
        if (prev >= 0 && idx > prev) showOrnament(prev);
      } else { drawHead(); pushStageState(); if (idx >= STAGES.length) drawResults(); }
      orns.querySelectorAll('.orn').forEach((o) => { const k = Number(o.dataset.i); const on = k < idx; o.classList.toggle('on', on); o.textContent = on ? STAGES[k].letter : '?'; });
      standBox.innerHTML = ''; standBox.append(standingsEl(tid));
      drawPresence();
    },
    tick() {
      const m = S.meta;
      if (!m || !m.startedAt) return;
      const el0 = (now() - m.startedAt) / 1000;
      if (el0 < 0) { count.hidden = false; count.textContent = Math.ceil(-el0); count.className = 'countdown'; } else if (!count.hidden) { count.classList.add('go'); count.textContent = 'Go!'; setTimeout(() => { count.hidden = true; }, 900); }
      const p = S.play[tid] || {};
      const fin = p.finishedAt ? (p.finishedAt - m.startedAt) / 1000 : el0;
      timerEl.textContent = fmt(Math.max(0, fin)) + ' / ' + CONFIG.TIME_LIMIT_MIN + ':00';
      penEl.textContent = p.penalty ? `+${fmt(p.penalty)} penalties` : '';
      presence.querySelectorAll('.pres').forEach((n) => {
        const pl = S.players[n.dataset.pid];
        n.classList.toggle('off', !pl || now() - (pl.seen || 0) > ACTIVE_MS);
        n.classList.toggle('act', now() - (lastAct[n.dataset.pid] || 0) < 2500);
      });
    },
    destroy() { unsubs.forEach((u) => u && u()); if (stageApi && stageApi.destroy) stageApi.destroy(); },
  };
  return api;
}

// ── ENDED ───────────────────────────────────────────────────
function viewEnded() {
  const dyn = h('div');
  return {
    el: h('div', { class: 'wrap narrow' }, brandHeader('Final results'), dyn),
    update() {
      const p = me();
      const rows = standings();
      dyn.innerHTML = '';
      dyn.append(h('section', { class: 'card center' }, h('div', { class: 'trophy' }, '🏆'), h('h2', null, rows[0] && rows[0].done ? `${rows[0].t.name} escaped first!` : 'Time is up!'), h('p', { class: 'mute' }, rows[0] && rows[0].done ? `Winning time: ${fmt(rows[0].time)}` : 'The snow settled before anyone broke free. Great effort, everyone.'), standingsEl(p && p.team, true)));
    },
  };
}

// ── router ──────────────────────────────────────────────────
function pickView() {
  if (S.host) return 'host';
  const p = me();
  if (!p) return 'join';
  const ph = phase();
  if (ph === 'ended') return 'ended';
  if (ph === 'playing') return p.team && S.teams[p.team] && S.play[p.team] ? 'game:' + p.team : 'wait';
  return 'lobby';
}

let pending = false;
function render() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    if (S.loaded.size < 4) return;
    const key = pickView();
    if (key !== S.viewKey) {
      S.api && S.api.destroy && S.api.destroy();
      S.viewKey = key;
      const [name, arg] = key.split(':');
      S.api = { join: viewJoin, lobby: viewLobby, wait: viewWait, host: viewHost, game: () => viewGame(arg), ended: viewEnded }[name]();
      rootEl.replaceChildren(S.api.el);
      window.scrollTo(0, 0);
    }
    S.api.update && S.api.update();
    S.api.tick && S.api.tick();
  });
}

function checkBanner() {
  const b = S.meta && S.meta.banner;
  if (b && b.t > S.lastBanner) {
    if (S.lastBanner && now() - b.t < 60000 && !S.host) toast(b.text);
    S.lastBanner = b.t;
  }
}

function sig(p) { return JSON.stringify(Object.entries(p || {}).map(([k, v]) => [k, v.name, v.icon, v.team, v.joinedAt])); }

async function main() {
  await store.init();
  kv = store.mode === 'demo' ? safeSS : safeLS;
  pid = kv.get('nsx-pid');
  if (!pid) { pid = uid(10); kv.set('nsx-pid', pid); }
  S.host = kv.get('nsx-host') === '1';
  const sub = (name, key, after) => store.on(`${B}/${name}`, (v) => {
    const prev = key === 'players' ? sig(S.players) : null;
    S[key] = v || (key === 'meta' ? null : {});
    S.loaded.add(name);
    if (after) after();
    if (key === 'players' && S.loaded.has('players') && prev === sig(S.players) && S.viewKey) return;
    render();
  });
  sub('meta', 'meta', checkBanner);
  sub('players', 'players');
  sub('teams', 'teams');
  sub('play', 'play');
  const beat = () => { if (me()) store.set(`${B}/players/${pid}/seen`, now()); };
  beat();
  setInterval(beat, 8000);
  setInterval(() => {
    const key = pickView();
    if (key !== S.viewKey) render(); else S.api && S.api.tick && S.api.tick();
  }, 1000);
}

main().catch((e) => {
  console.error(e);
  rootEl.replaceChildren(h('div', { class: 'wrap narrow' }, h('section', { class: 'card' }, h('h2', null, 'Could not connect'), h('p', null, 'The game could not reach its database. Check js/config.js and your Firebase settings, then reload.'), h('pre', { class: 'tiny' }, String(e && e.message || e)))));
});
