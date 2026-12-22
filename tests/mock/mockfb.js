(() => {
  const clone = v => v == null ? null : JSON.parse(JSON.stringify(v));
  const ts = v => { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return Date.now(); const o = Array.isArray(v) ? [] : {}; for (const k in v) o[k] = ts(v[k]); return o; } return v; };
  const snap = (v, key) => ({ val: () => clone(v), key, exists: () => v != null });
  let idc = 0;
  const db = {
    getDatabase: () => ({}), goOnline: () => { window.__dbConn = (window.__dbConn||0)+1; }, goOffline: () => { window.__dbConn = 0; },
    ref: (_, path) => ({ path, key: path.split('/').pop() }),
    push: r => { const k = 'g' + Date.now().toString(36) + (idc++) + Math.random().toString(36).slice(2, 6); return { path: r.path + '/' + k, key: k }; },
    set: async (r, v) => { await window.__dbSet(r.path, JSON.stringify(ts(v))); },
    remove: async r => { await window.__dbSet(r.path, 'null'); },
    get: async r => snap(JSON.parse(await window.__dbGet(r.path)), r.key),
    onValue: (r, cb) => {
      if (r.path === '.info/serverTimeOffset') { setTimeout(() => cb(snap(0)), 0); return () => {}; }
      if (r.path === '.info/connected') { setTimeout(() => cb(snap(true)), 0); return () => {}; }
      let last = undefined, stop = false;
      const poll = async () => { if (stop) return; const j = await window.__dbGet(r.path); if (j !== last) { last = j; cb(snap(JSON.parse(j), r.key)); } setTimeout(poll, 80); };
      poll(); return () => { stop = true; };
    },
    runTransaction: async (r, fn) => {
      for (let i = 0; i < 20; i++) {
        const j = await window.__dbGet(r.path); const cur = JSON.parse(j);
        const nv = fn(clone(cur));
        if (nv === undefined) return { committed: false, snapshot: snap(cur) };
        const out = ts(nv);
        if (await window.__dbCas(r.path, j, JSON.stringify(out))) return { committed: true, snapshot: snap(out) };
      }
      throw new Error('txn retries');
    },
    onDisconnect: () => ({ remove: async () => {}, cancel: async () => {}, set: async () => {} }),
    serverTimestamp: () => ({ '.sv': 'timestamp' }),
  };
  let cbs = [], user = localStorage.getItem('mockSigned') ? window.__MOCK_USER__ : null;
  const auth = {
    getAuth: () => ({}),
    onAuthStateChanged: (_, cb) => { cbs.push(cb); setTimeout(() => cb(user), 10); },
    signInWithPopup: async () => { user = window.__MOCK_USER__; localStorage.setItem('mockSigned','1'); cbs.forEach(c => c(user)); return { user }; },
    signOut: async () => { user = null; localStorage.removeItem('mockSigned'); cbs.forEach(c => c(user)); },
    GoogleAuthProvider: class {},
    signInWithCustomToken: async (_, token) => { user = window.__MOCK_TG_USER__ || window.__MOCK_USER__; localStorage.setItem('mockSigned','1'); cbs.forEach(c => c(user)); return { user }; },
  };
  const P = segs => 'fs/' + segs.join('/');
  const docSnap = (v, id) => ({ id, exists: () => v != null, data: () => clone(v) });
  const fs = {
    getFirestore: () => ({}),
    doc: (_, ...s) => ({ path: P(s), id: s[s.length - 1] }),
    collection: (_, ...s) => ({ path: P(s) }),
    getDoc: async d => docSnap(JSON.parse(await window.__dbGet(d.path)), d.id),
    serverTimestamp: () => Date.now(),
    runTransaction: async (_, fn) => {
      const w = [];
      const tx = { get: fs.getDoc, set: (d, v) => w.push(['s', d, v]), update: (d, v) => w.push(['u', d, v]), delete: d => w.push(['d', d]) };
      const r = await fn(tx);
      for (const [t, d, v] of w) {
        if (t === 's') await window.__dbSet(d.path, JSON.stringify(v));
        else if (t === 'd') await window.__dbSet(d.path, 'null');
        else { const cur = JSON.parse(await window.__dbGet(d.path)) || {}; await window.__dbSet(d.path, JSON.stringify({ ...cur, ...v })); }
      }
      return r;
    },
    setDoc: async (d, v) => { await window.__dbSet(d.path, JSON.stringify(v)); },
    deleteDoc: async d => { await window.__dbSet(d.path, 'null'); },
    updateDoc: async (d, v) => { const cur = JSON.parse(await window.__dbGet(d.path)) || {}; await window.__dbSet(d.path, JSON.stringify({ ...cur, ...v })); },
    query: (c, ...m) => ({ c, m }), orderBy: (f, dir) => ({ t: 'o', f, dir }), limit: n => ({ t: 'l', n }),
    getDocs: async q => {
      if (!q.c) q = { c: q, m: [] };
      const all = JSON.parse(await window.__dbGet(q.c.path)) || {};
      let docs = Object.entries(all).map(([id, v]) => docSnap(v, id));
      for (const m of q.m) { if (m.t === 'o') docs.sort((a, b) => (m.dir === 'desc' ? -1 : 1) * (a.data()[m.f] - b.data()[m.f])); if (m.t === 'l') docs = docs.slice(0, m.n); }
      return { docs };
    },
  };
  window.__FB_MOCK__ = { app: { initializeApp: () => ({}) }, auth, db, fs };
})();
// Server /api/finish taqlidi (testlar uchun)
window.__FINISH__ = async (gid, uid) => {
  const G = k => window.__dbGet(k).then(JSON.parse), S = (k, v) => window.__dbSet(k, JSON.stringify(v));
  const g = await G('games/' + gid); const me = g.w.uid === uid ? 'w' : 'b';
  const r0 = await window.__dbGet('rated/' + gid);
  if (r0 !== 'null') return { delta: JSON.parse(r0)[me] };
  const res = g.result; if (res.abort) return { delta: 0 };
  const sw = res.win == null ? 0.5 : res.win === 'w' ? 1 : 0;
  const W = await G('fs/users/' + g.w.uid), B = await G('fs/users/' + g.b.uid);
  const e = (a, b, s) => Math.round(32 * (s - 1 / (1 + 10 ** ((b - a) / 400))));
  const dw = e(W.rating, B.rating, sw), db = e(B.rating, W.rating, 1 - sw);
  if (!(await window.__dbCas('rated/' + gid, 'null', JSON.stringify({ w: dw, b: db })))) return { delta: JSON.parse(await window.__dbGet('rated/' + gid))[me] };
  const f = s => s === 1 ? 'w' : s === 0 ? 'l' : 'd';
  await S('fs/users/' + g.w.uid, { ...W, rating: W.rating + dw, [f(sw)]: (W[f(sw)] || 0) + 1 });
  await S('fs/users/' + g.b.uid, { ...B, rating: B.rating + db, [f(1 - sw)]: (B[f(1 - sw)] || 0) + 1 });
  await S(`fs/users/${g.w.uid}/games/${gid}`, { at: Date.now(), opp: g.b.nick, oppR: B.rating, color: 'w', res: f(sw), why: res.why, tc: g.tc.label, moves: g.moves, delta: dw });
  await S(`fs/users/${g.b.uid}/games/${gid}`, { at: Date.now(), opp: g.w.nick, oppR: W.rating, color: 'b', res: f(1 - sw), why: res.why, tc: g.tc.label, moves: g.moves, delta: db });
  if (g.t) { const T = await G('fs/tournaments/' + g.t); const p = T && T.pairs[g.p]; if (p && p.gid === gid && !p.res) { p.res = sw === 1 ? 'w' : sw === 0 ? 'b' : 'd'; if (T.pairs.every(x => x.res)) T.status = 'done'; await S('fs/tournaments/' + g.t, T); } }
  return { delta: me === 'w' ? dw : db, cat: g.tc.daily ? 'daily' : 'blitz' };
};
window.__API__ = async (name, d, uid) => {
  const G = k => window.__dbGet(k).then(JSON.parse), S = (k, v) => window.__dbSet(k, JSON.stringify(v));
  (window.__API_CALLS__ = window.__API_CALLS__ || []).push([name, d]);
  if (name === 'tg') {
    if (d.a === 'info') return { bot: window.__TG_BOT__ || '' };
    if (d.a === 'auth') return { token: 'mock-token', start: '', name: 'Test', username: 'tg_tester', bot: window.__TG_BOT__ || 'AceTestBot' };
    if (d.a === 'status') return { linked: !!window.__TG_LINKED__, username: window.__TG_LINKED__ ? 'linked_user' : '' };
    if (d.a === 'link') { if (window.__TG_LINK_FAIL__) throw new Error(window.__TG_LINK_FAIL__); return { url: 'https://t.me/AceTestBot?start=link_abc' }; }
  }
  if (name === 'admin') {
    if (d.action === 'whoami') return { admin: !!window.__ADMIN__ };
    if (d.action === 'reports') return { list: window.__REPORTS__ || [] };
    if (d.action === 'errors') return { list: window.__ERRORS__ || [] };
    if (d.action === 'user') return { user: (window.__REPORTS__ || []).map(r => r.user).find(u => u.nick.toLowerCase() === String(d.nick).toLowerCase()) || null };
    return { ok: true };
  }
  if (name !== 'tour') return {};
  const me = await G('fs/users/' + uid);
  if (d.action === 'create') { const tid = 'tour' + Math.random().toString(36).slice(2, 8); await S('fs/tournaments/' + tid, { name: d.name || 'T', owner: uid, tc: d.tc, players: [{ uid, nick: me.nick }], status: 'open', pairs: [] }); await S(`fs/users/${uid}/tours/${tid}`, { name: d.name || 'T', at: Date.now() }); return { tid }; }
  const T = await G('fs/tournaments/' + d.tid); if (!T) throw new Error('bunday turnir yo‘q');
  if (d.action === 'join') { if (!T.players.some(p => p.uid === uid)) T.players.push({ uid, nick: me.nick }); await S('fs/tournaments/' + d.tid, T); await S(`fs/users/${uid}/tours/${d.tid}`, { name: T.name, at: Date.now() }); return { ok: true }; }
  if (d.action === 'start') { const P = T.players; T.pairs = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) T.pairs.push({ r: 1, w: P[i].uid, b: P[j].uid, gid: null, res: null }); T.status = 'run'; await S('fs/tournaments/' + d.tid, T); return { ok: true }; }
  if (d.action === 'setgid') { T.pairs[d.p].gid = d.gid; await S('fs/tournaments/' + d.tid, T); return { ok: true }; }
};
