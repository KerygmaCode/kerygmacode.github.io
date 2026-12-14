// Tiny realtime data layer with two interchangeable back ends:
//   • Firebase Realtime Database (live mode, works across the internet)
//   • Local demo store (same browser only, syncs between tabs)
import { CONFIG } from './config.js';

export let mode = 'demo';
let impl;

export async function init() {
  const f = CONFIG.firebase || {};
  if (f.databaseURL && !/YOUR/.test(f.databaseURL)) {
    impl = await firebaseImpl(f);
    mode = 'live';
  } else {
    impl = localImpl();
    mode = 'demo';
  }
}

export const get = (p) => impl.get(p);
export const set = (p, v) => impl.set(p, v);
export const update = (p, v) => impl.update(p, v);
export const push = (p, v) => impl.push(p, v);
export const remove = (p) => impl.remove(p);
export const on = (p, cb) => impl.on(p, cb);
// fn(current) -> new value, or undefined to abort. Resolves true if committed.
export const txn = (p, fn) => impl.txn(p, fn);
export const now = () => impl.now();

async function firebaseImpl(cfg) {
  const v = '10.12.2';
  const [{ initializeApp }, D] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${v}/firebase-database.js`),
  ]);
  const app = initializeApp(cfg);
  const db = D.getDatabase(app);
  let offset = 0;
  D.onValue(D.ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  const r = (p) => D.ref(db, p);
  return {
    get: async (p) => (await D.get(r(p))).val(),
    set: (p, val) => D.set(r(p), val),
    update: (p, val) => D.update(r(p), val),
    push: (p, val) => D.push(r(p), val),
    remove: (p) => D.remove(r(p)),
    on: (p, cb) => D.onValue(r(p), (s) => cb(s.val())),
    txn: async (p, fn) => (await D.runTransaction(r(p), fn)).committed,
    now: () => Date.now() + offset,
  };
}

function localImpl() {
  const KEY = 'nsx-demo-db';
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('nsx-demo') : null;
  const subs = new Set();
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  let tree = load();
  const keys = (p) => p.split('/').filter(Boolean);
  const clone = (v) => (v == null ? null : JSON.parse(JSON.stringify(v)));
  const getAt = (p) => {
    let n = tree;
    for (const k of keys(p)) {
      if (n == null || typeof n !== 'object') return null;
      n = n[k];
    }
    return n === undefined ? null : n;
  };
  const setAt = (p, val) => {
    const ks = keys(p);
    if (!ks.length) { tree = val == null ? {} : val; return; }
    const chain = [tree];
    let n = tree;
    for (let i = 0; i < ks.length - 1; i++) {
      if (n[ks[i]] == null || typeof n[ks[i]] !== 'object') {
        if (val == null) return;
        n[ks[i]] = {};
      }
      n = n[ks[i]];
      chain.push(n);
    }
    if (val == null) delete n[ks[ks.length - 1]];
    else n[ks[ks.length - 1]] = val;
    for (let i = chain.length - 1; i > 0; i--) {
      if (Object.keys(chain[i]).length === 0) delete chain[i - 1][ks[i - 1]];
    }
  };
  const fire = () => {
    subs.forEach((s) => {
      const val = getAt(s.p);
      const j = JSON.stringify(val);
      if (j !== s.last) { s.last = j; s.cb(clone(val)); }
    });
  };
  const mutate = (fn) => { tree = load(); const out = fn(); try { localStorage.setItem(KEY, JSON.stringify(tree)); } catch { /* ignore */ } bc && bc.postMessage(1); fire(); return out; };
  if (bc) bc.onmessage = () => { tree = load(); fire(); };
  window.addEventListener('storage', (e) => { if (e.key === KEY) { tree = load(); fire(); } });

  const applyUpdate = (p, obj) => { for (const [k, v] of Object.entries(obj)) setAt(p + '/' + k, v == null ? null : clone(v)); };
  return {
    get: async (p) => { tree = load(); return clone(getAt(p)); },
    set: async (p, v) => mutate(() => setAt(p, v == null ? null : clone(v))),
    update: async (p, o) => mutate(() => applyUpdate(p, o)),
    push: async (p, v) => mutate(() => {
      const k = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      setAt(p + '/' + k, clone(v));
      return { key: k };
    }),
    remove: async (p) => mutate(() => setAt(p, null)),
    on: (p, cb) => {
      const s = { p, cb, last: undefined };
      subs.add(s);
      queueMicrotask(() => {
        if (!subs.has(s)) return;
        tree = load();
        const val = getAt(p);
        s.last = JSON.stringify(val);
        cb(clone(val));
      });
      return () => subs.delete(s);
    },
    txn: async (p, fn) => mutate(() => {
      const cur = clone(getAt(p));
      const next = fn(cur);
      if (next === undefined) return false;
      setAt(p, next == null ? null : clone(next));
      return true;
    }),
    now: () => Date.now(),
  };
}
