// Ace Chess — onlayn o'yin moduli (Firebase: Auth + Realtime Database + Firestore)
import { firebaseConfig } from './firebase-config.js';

const V = '13.5.0';
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
const FZ = window.FZ;
const { G, $ } = FZ;
const TCO = FZ.TCS.filter(t => t[1]).concat([['Kunlik', '1 kun', 86400, 0]]); // vaqtsiz variant yo'q; kunlik — har yurishga 1 kun
const isDaily = tc => !!(tc && tc.daily);
const cat = tc => (!tc ? 'blitz' : tc.daily ? 'daily' : tc.base < 180000 ? 'bullet' : tc.base < 600000 ? 'blitz' : 'rapid');
const CATN = { bullet: 'Bullet', blitz: 'Blits', rapid: 'Rapid', daily: 'Kunlik' };
const tcOf = t => ({ base: t[2] * 1000, inc: t[3] * 1000, label: t[1], ...(t[1] === '1 kun' ? { daily: true } : {}) });
const myR = c => (O.prof && O.prof.rt && O.prof.rt[c]) || (O.prof && O.prof.rating) || 1200;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const opp = c => (c === 'w' ? 'b' : 'w');

const O = {
  sdk: null, ready: false, err: null, authErr: '',
  user: null, prof: null, nickErr: '', hist: [],
  tcI: 1, seek: null, invite: null, refreshT: null,
  gid: null, g: null, color: null, off: null, moveStr: null, R: null,
  pending: false, claiming: false, shown: {}, rated: {}, offset: 0, flipSet: null, delta: null,
};
try { const v = localStorage.getItem('farzin-otc'); const t = +v; if (v !== null && t >= 0 && t < TCO.length) O.tcI = t; } catch (e) {}
const srvNow = () => Date.now() + O.offset;

/* ---------- Firebase'ni yuklash ---------- */
async function boot() {
  if (!firebaseConfig || !firebaseConfig.apiKey || !firebaseConfig.databaseURL) { O.err = 'config'; paintAll(); return; }
  try {
    const sdk = window.__FB_MOCK__ || await (async () => {
      const [app, auth, db, fs] = await Promise.all(['app', 'auth', 'database', 'firestore'].map(n => import(`${CDN}firebase-${n}.js`)));
      return { app, auth, db, fs };
    })();
    O.sdk = sdk;
    const app = sdk.app.initializeApp(firebaseConfig); O.app = app;
    O.auth = sdk.auth.getAuth(app);
    O.db = sdk.db.getDatabase(app);
    O.fs = sdk.fs.getFirestore(app);
    // Realtime Database'ga faqat onlayn bo'limga kirganda ulanamiz (bepul tarifda bir vaqtda 100 ulanish chegarasi bor)
    if (sdk.db.goOffline) sdk.db.goOffline(O.db);
    sdk.auth.onAuthStateChanged(O.auth, async u => {
      O.user = u; O.prof = null; O.hist = []; O.friends = []; stopInbox(); stopFriendWatch();
      if (u) { await loadProfile(); if (O.prof) { if (O.dbOn) { setStatus(); watchInbox(); } loadFriends(); } }
      O.ready = true; paintAll(); joinFromUrl();
      if (u && O.prof) resume();
      if (u && !O.prof && G.phase !== 'online') openProfile();
      if (G.phase === 'online' && !inGame()) FZ.say(O.user && O.prof ? 'Vaqt nazoratini tanlang va raqib qidiring yoki do‘stingizni taklif qiling.' : O.user ? 'Xush kelibsiz! Avval nik tanlang.' : 'Onlayn o‘ynash uchun Google hisobingiz bilan kiring.');
    });
  } catch (e) {
    console.error(e); O.err = 'load'; paintAll();
  }
}

async function loadProfile() {
  const { fs } = O.sdk;
  try {
    const d = await fs.getDoc(fs.doc(O.fs, 'users', O.user.uid));
    O.prof = d.exists() ? d.data() : null;
    if (O.prof) { syncPuzzle(); loadHistory(); }
  } catch (e) { console.error(e); O.authErr = 'Profilni o‘qib bo‘lmadi. Firestore qoidalarini tekshiring.'; }
}
async function loadHistory() {
  const { fs } = O.sdk;
  try {
    const q = fs.query(fs.collection(O.fs, 'users', O.user.uid, 'games'), fs.orderBy('at', 'desc'), fs.limit(20));
    const r = await fs.getDocs(q);
    O.hist = r.docs.map(d => ({ id: d.id, ...d.data() }));
    paintAll();
  } catch (e) { console.error(e); }
}

/* ---------- Masala reytingini profil bilan bog'lash ---------- */
function syncPuzzle() {
  const P = FZ.P;
  if (typeof O.prof.pr === 'number') { P.rating = O.prof.pr; FZ.pSave(); if (G.phase === 'puzzle') FZ.render(); }
  else puzzleRated(P.rating);
}
async function puzzleRated(r) {
  if (!O.user || !O.prof) return;
  O.prof.pr = r;
  try { const { fs } = O.sdk; await fs.updateDoc(fs.doc(O.fs, 'users', O.user.uid), { pr: r }); } catch (e) { console.error(e); }
}

/* ---------- Kirish / chiqish / nik ---------- */
async function signIn() {
  const { auth } = O.sdk; O.authErr = '';
  try { await auth.signInWithPopup(O.auth, new auth.GoogleAuthProvider()); }
  catch (e) {
    const c = e && e.code || '';
    if (c.includes('popup-closed') || c.includes('cancelled-popup')) return;
    O.authErr = c.includes('unauthorized-domain')
      ? 'Bu sayt manzili Firebase’da ruxsat etilmagan. Firebase Console → Authentication → Settings → Authorized domains ga sayt domenini qo‘shing.'
      : c.includes('popup-blocked') ? 'Brauzer oynani to‘sib qo‘ydi. Qalqib chiquvchi oynalarga ruxsat bering va qayta bosing.'
      : 'Kirishda xatolik: ' + (c || e.message);
    paintAll();
  }
}
async function signOutNow() {
  if (busy()) { FZ.say('O‘yin davom etayotganda chiqib bo‘lmaydi.', 'bad'); return; }
  await cancelWaiting();
  await O.sdk.auth.signOut(O.auth);
}
async function saveNick(nick) {
  const { fs } = O.sdk; nick = nick.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) { O.nickErr = 'Nik 3–16 belgidan iborat bo‘lsin: lotin harflari, raqamlar yoki _'; paintAll(); return; }
  try {
    await fs.runTransaction(O.fs, async tx => {
      const nr = fs.doc(O.fs, 'nicks', nick.toLowerCase());
      if ((await tx.get(nr)).exists()) throw new Error('taken');
      tx.set(nr, { uid: O.user.uid });
      tx.set(fs.doc(O.fs, 'users', O.user.uid), { nick, rating: 1200, w: 0, l: 0, d: 0, created: fs.serverTimestamp() });
    });
    O.nickErr = ''; await loadProfile(); setStatus(); watchInbox(); loadFriends(); paintAll(); joinFromUrl();
    FZ.say(`Tayyor, ${nick}! Endi raqib qidirishingiz mumkin.`, 'good');
    if (G.phase === 'profile') renderProfile();
  } catch (e) {
    O.nickErr = e.message === 'taken' ? 'Bu nik band. Boshqasini tanlang.' : 'Saqlab bo‘lmadi: ' + (e.code || e.message);
    paintAll();
  }
}
async function changeNick(nick) {
  const { fs } = O.sdk; nick = nick.trim();
  if (nick === O.prof.nick) { O.editNick = false; renderProfile(); return; }
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) { O.nickErr = 'Nik 3–16 belgidan iborat bo‘lsin: lotin harflari, raqamlar yoki _'; renderProfile(); return; }
  try {
    await fs.runTransaction(O.fs, async tx => {
      const nr = fs.doc(O.fs, 'nicks', nick.toLowerCase());
      const same = nick.toLowerCase() === O.prof.nick.toLowerCase();
      if (!same && (await tx.get(nr)).exists()) throw new Error('taken');
      if (!same) { tx.set(nr, { uid: O.user.uid }); tx.delete(fs.doc(O.fs, 'nicks', O.prof.nick.toLowerCase())); }
      tx.update(fs.doc(O.fs, 'users', O.user.uid), { nick });
    });
    O.nickErr = ''; O.editNick = false; await loadProfile(); paintAll(); renderProfile();
    FZ.say(`Nik o‘zgartirildi: ${nick}`, 'good');
  } catch (e) {
    O.nickErr = e.message === 'taken' ? 'Bu nik band. Boshqasini tanlang.' : 'Saqlab bo‘lmadi: ' + (e.code || e.message);
    renderProfile();
  }
}
const meP = tc => ({ uid: O.user.uid, nick: O.prof.nick, rating: tc ? myR(cat(tc)) : O.prof.rating });

/* ---------- Realtime Database yordamchilari ---------- */
// Tranzaksiyadan oldin ma'lumot keshda bo'lishi uchun vaqtincha tinglaymiz
function cached(r) {
  const { db } = O.sdk;
  return new Promise(res => { let off = null; off = db.onValue(r, () => res(() => off && off())); });
}
async function txn(path, fn) {
  const { db } = O.sdk; const r = db.ref(O.db, path);
  const off = await cached(r);
  try { return await db.runTransaction(r, fn); } finally { off(); }
}

/* ---------- Raqib qidirish ---------- */
async function newGame(mode) {
  const { db } = O.sdk; const tc = TCO[O.tcI];
  const gref = db.push(db.ref(O.db, 'games'));
  const color = Math.random() < 0.5 ? 'w' : 'b';
  const g = { status: 'waiting', mode, tc: tcOf(tc), moves: '', created: db.serverTimestamp() };
  g[color] = meP(g.tc);
  await db.set(gref, g);
  db.onDisconnect(gref).remove();
  return gref.key;
}
async function seek() {
  if (O.seek || O.invite) return;
  const { db } = O.sdk; const tc = TCO[O.tcI]; const key = tc[1] === '1 kun' ? 'daily' : tc[1].replace('+', '_');
  O.seek = { key, gid: null }; paintAll();
  try {
    const gid = await newGame('seek');
    let taken = null;
    const r = await txn('lobby/' + key, cur => {
      taken = null;
      if (cur && cur.uid !== O.user.uid && !isBlocked(cur.uid) && srvNow() - (cur.ts || 0) < 60000) { taken = cur; return null; }
      return { uid: O.user.uid, gid, ts: srvNow() };
    });
    if (!r.committed) throw new Error('lobby');
    if (taken) {
      await db.onDisconnect(db.ref(O.db, 'games/' + gid)).cancel();
      await db.remove(db.ref(O.db, 'games/' + gid));
      O.seek = null;
      const ok = await join(taken.gid);
      if (!ok) { setTimeout(seek, 300); }
      return;
    }
    O.seek.gid = gid; listen(gid);
    clearInterval(O.refreshT);
    O.refreshT = setInterval(() => {
      if (!O.seek) { clearInterval(O.refreshT); return; }
      txn('lobby/' + key, cur => (cur && cur.gid === gid ? { ...cur, ts: srvNow() } : undefined)).catch(() => {});
    }, 20000);
  } catch (e) {
    console.error(e); O.seek = null; FZ.say('Raqib qidirishda xatolik: ' + (e.code || e.message), 'bad'); paintAll();
  }
}
async function invite() {
  if (O.seek || O.invite) return;
  try {
    const gid = await newGame('invite');
    const url = `${location.origin}${location.pathname}?o=${gid}`;
    O.invite = { gid, url }; listen(gid); paintAll();
  } catch (e) { console.error(e); FZ.say('Taklif yaratib bo‘lmadi: ' + (e.code || e.message), 'bad'); }
}
async function cancelWaiting() {
  const { db } = O.sdk || {}; if (!db) return;
  clearInterval(O.refreshT);
  const s = O.seek, i = O.invite; O.seek = null; O.invite = null;
  if (i && i.to) db.remove(db.ref(O.db, `inbox/${i.to.uid}/${i.gid}`)).catch(() => {});
  const gid = (s && s.gid) || (i && i.gid);
  if (s && s.gid) await txn('lobby/' + s.key, cur => (cur && cur.gid === s.gid ? null : undefined)).catch(() => {});
  if (gid && O.g && O.g.status === 'waiting') {
    stopListen();
    await db.onDisconnect(db.ref(O.db, 'games/' + gid)).cancel().catch(() => {});
    await db.remove(db.ref(O.db, 'games/' + gid)).catch(() => {});
  }
  paintAll();
}
async function join(gid) {
  let res = null;
  try {
    const r = await txn('games/' + gid, g => {
      if (!g) return g;
      if (g.status !== 'waiting') return;
      if ((g.w && g.w.uid === O.user.uid) || (g.b && g.b.uid === O.user.uid)) return;
      const slot = g.w ? 'b' : 'w';
      if (g[slot]) return;
      g[slot] = meP(g.tc); g.status = 'active';
      g.clock = { w: g.tc.base, b: g.tc.base }; g.lastAt = srvNow(); g.draw = null;
      return g;
    });
    res = r.committed && r.snapshot.val();
  } catch (e) { console.error(e); return false; }
  if (!res || res.status !== 'active' || !((res.w && res.w.uid === O.user.uid) || (res.b && res.b.uid === O.user.uid))) return false;
  if (!isDaily(res.tc)) O.sdk.db.set(O.sdk.db.ref(O.db, 'live/' + gid), { w: { nick: res.w.nick, rating: res.w.rating }, b: { nick: res.b.nick, rating: res.b.rating }, tc: res.tc.label, at: srvNow() }).catch(() => {});
  listen(gid); return true;
}
async function joinFromUrl() {
  const dg = new URLSearchParams(location.search).get('g');
  if (dg && O.user && O.prof) {
    try { history.replaceState(null, '', location.pathname + '#onlayn'); } catch (e) {}
    open(); if (!busy()) listen(dg); return;
  }
  const id = new URLSearchParams(location.search).get('o');
  if (!id || !O.user || !O.prof) { if (id && O.ready && G.phase !== 'online') open(); return; }
  try { history.replaceState(null, '', location.pathname + '#onlayn'); } catch (e) {}
  open();
  const { db } = O.sdk;
  const snap = await db.get(db.ref(O.db, 'games/' + id)).catch(() => null);
  const g = snap && snap.val();
  if (g && g.status === 'waiting' && ((g.w && g.w.uid === O.user.uid) || (g.b && g.b.uid === O.user.uid))) {
    O.invite = { gid: id, url: `${location.origin}${location.pathname}?o=${id}` }; listen(id); return;
  }
  if (g && g.status === 'active' && ((g.w && g.w.uid === O.user.uid) || (g.b && g.b.uid === O.user.uid))) { listen(id); return; }
  const ok = await join(id);
  if (!ok) FZ.say('Bu taklif eskirgan yoki allaqachon band.', 'bad');
}

/* ---------- O'yinni tinglash ---------- */
const LIVE = 'farzin-live';
function remember(gid) { try { gid ? localStorage.setItem(LIVE, gid) : localStorage.removeItem(LIVE); } catch (e) {} }
async function resume() {
  let gid = null; try { gid = localStorage.getItem(LIVE); } catch (e) {}
  if (!gid || O.gid) return;
  dbOn();
  const { db } = O.sdk;
  const snap = await db.get(db.ref(O.db, 'games/' + gid)).catch(() => null);
  const g = snap && snap.val();
  if (g && g.status === 'active' && ((g.w && g.w.uid === O.user.uid) || (g.b && g.b.uid === O.user.uid))) {
    listen(gid); open(); FZ.say('Davom etayotgan o‘yiningizga qaytdingiz.', 'good');
  } else remember(null);
}
function stopListen() { if (O.off) { O.off(); O.off = null; } }
function listen(gid) {
  const { db } = O.sdk;
  stopListen();
  O.gid = gid; O.g = null; O.moveStr = null; O.R = null; O.flipSet = null; O.delta = null;
  O.chatN = null; O.bub = {}; O.presSet = null; O.rmWait = null; O.discShown = 0;
  O.off = db.onValue(db.ref(O.db, 'games/' + gid), snap => onGame(gid, snap.val()));
}
function onGame(gid, g) {
  if (gid !== O.gid) return;
  if (!g) {
    if (O.seek || O.invite) { O.seek = null; O.invite = null; }
    stopListen(); O.gid = null; O.g = null; paintAll(); return;
  }
  const was = O.g && O.g.status;
  O.g = g;
  O.color = g.w && g.w.uid === O.user.uid ? 'w' : g.b && g.b.uid === O.user.uid ? 'b' : null;
  if (g.status === 'waiting') { paintAll(); return; }
  if (O.seek || O.invite) {
    clearInterval(O.refreshT); O.seek = null; O.invite = null;
    O.sdk.db.onDisconnect(O.sdk.db.ref(O.db, 'games/' + gid)).cancel().catch(() => {});
  }
  if (was === 'waiting' || was == null) {
    if (g.status === 'active') { FZ.snd(false); FZ.say(`O‘yin boshlandi! Siz ${O.color === 'w' ? 'oqlar' : 'qoralar'} bilan o‘ynaysiz.`, 'good'); }
  }
  if (O.color) remember(g.status === 'active' && !isDaily(g.tc) ? gid : null);
  if (O.color && isDaily(g.tc) && g.status === 'active' && !(O.udSet || (O.udSet = {}))[gid]) {
    O.udSet[gid] = 1; const op = opp(O.color);
    O.sdk.db.set(O.sdk.db.ref(O.db, `udaily/${O.user.uid}/${gid}`), { opp: g[op].nick, color: O.color, tc: g.tc.label, at: srvNow() }).catch(() => {});
  }
  if (g.status === 'active' && O.color && O.presSet !== gid) setPresence(gid);
  readChat(g);
  if (O.rmWait && g.rematch && g.rematch.st === 'no' && O.rmWait.old === gid) {
    const w = O.rmWait; O.rmWait = null; if (O.rmOff) O.rmOff();
    O.sdk.db.remove(O.sdk.db.ref(O.db, 'games/' + w.gid)).catch(() => {});
    FZ.say('Raqib qayta o‘ynashni rad etdi.', 'bad');
  }
  sync(g);
  if (g.status === 'over') { G.pre = null; onOver(gid, g); }
  if (G.phase === 'online') FZ.render();
  if (G.pre && G.phase === 'online' && canMove()) setTimeout(FZ.runPre, 40);
}
function sync(g) {
  const str = g.moves || '';
  if (O.flipSet !== O.gid) { O.flipSet = O.gid; G.flip = O.color === 'b'; }
  if (str !== O.moveStr) {
    const prevN = O.R ? O.R.moves.length : 0;
    let done = O.R ? O.R.moves.map(FZ.uciOf).join(' ') : '';
    if (!O.R || !(done === '' || str === done || str.startsWith(done + ' '))) { O.R = replay(''); done = ''; }
    const rest = str.slice(done.length).trim();
    for (const u of rest ? rest.split(' ') : []) step(O.R, u);
    O.moveStr = str;
    if (O.R.moves.length > prevN && O.R.st.t === O.color && prevN > 0) FZ.snd(!!O.R.last.c);
    G.sel = -1; G.hint = null;
  }
  const R = O.R;
  G.st = R.st; G.hist = R.hist; G.sans = R.sans; G.moves = R.moves; G.keys = R.keys; G.last = R.last;
  G.me = O.color || 'w';
  G.over = g.status === 'over' ? (g.result || { win: null, why: '' }) : null;
  G.legal = FZ.legal(G.st);
  O.pending = false;
}
function replay(str) {
  const R = { st: FZ.fromFen(FZ.START), hist: [], sans: [], moves: [], keys: {}, last: null };
  R.keys[FZ.key(R.st)] = 1;
  for (const u of str ? str.split(' ') : []) step(R, u);
  return R;
}
function step(R, u) {
  const m = FZ.fromUci(R.st, u); if (!m) return false;
  R.sans.push(FZ.san(R.st, m, FZ.legal(R.st)));
  R.hist.push({ st: R.st, last: R.last, keys: { ...R.keys } });
  R.moves.push(m); R.st = FZ.make(R.st, m); R.last = m;
  const k = FZ.key(R.st); R.keys[k] = (R.keys[k] || 0) + 1;
  return true;
}

/* ---------- Yurish, soat, natija ---------- */
const nMoves = g => (g.moves ? g.moves.split(' ').length : 0);
function remain(c) {
  const g = O.g; if (!g || !g.clock) return g && g.tc ? g.tc.base : 0;
  const n = nMoves(g), turn = n % 2 ? 'b' : 'w';
  return g.clock[c] - (g.status === 'active' && n >= 1 && turn === c ? srvNow() - g.lastAt : 0);
}
async function move(m) {
  if (!canMove()) return;
  const g = O.g, n = nMoves(g), u = FZ.uciOf(m), me = O.color;
  // Mahalliy oldindan ko'rsatish
  const R = O.R; const prev = { st: G.st, last: G.last };
  const nst = FZ.make(G.st, m); const k = FZ.key(nst);
  const end = FZ.endState(nst, (R.keys[k] || 0) + 1);
  O.pending = true; G.st = nst; G.last = m; G.sel = -1; FZ.snd(!!m.c); FZ.render();
  try {
    const r = await txn('games/' + O.gid, cur => {
      if (!cur) return cur;
      if (cur.status !== 'active' || nMoves(cur) !== n || (n % 2 ? 'b' : 'w') !== me) return;
      const now = srvNow();
      if (!cur.clock) cur.clock = { w: cur.tc.base, b: cur.tc.base };
      if (n >= 1) {
        cur.clock[me] -= now - cur.lastAt;
        if (cur.clock[me] <= 0) { cur.clock[me] = 0; cur.status = 'over'; cur.result = { ...timeoutResult(cur, me), by: O.user.uid }; return cur; }
      }
      if (isDaily(cur.tc)) cur.clock[me] = cur.tc.base; else cur.clock[me] += cur.tc.inc;
      cur.moves = cur.moves ? cur.moves + ' ' + u : u;
      cur.lastAt = now; cur.draw = null;
      if (end) { cur.status = 'over'; cur.result = { ...end, by: O.user.uid }; }
      return cur;
    });
    if (!r.committed) { G.st = prev.st; G.last = prev.last; O.pending = false; FZ.render(); }
    else if (isDaily(g.tc)) notify('move', { gid: O.gid });
  } catch (e) {
    console.error(e); G.st = prev.st; G.last = prev.last; O.pending = false;
    FZ.say('Yurishni yuborib bo‘lmadi. Internet aloqasini tekshiring.', 'bad'); FZ.render();
  }
}
function timeoutResult(g, loser) {
  const winner = opp(loser);
  const R = replay(g.moves || '');
  const mat = R.st.b.filter(p => p && p.toLowerCase() !== 'k' && (p === p.toUpperCase()) === (winner === 'w'));
  return mat.length ? { win: winner, why: 'Vaqt tugadi' } : { win: null, why: 'Vaqt tugadi, lekin raqibda mot uchun dona yo‘q' };
}
async function claimTimeout() {
  if (O.claiming) return; O.claiming = true;
  try {
    await txn('games/' + O.gid, cur => {
      if (!cur || cur.status !== 'active') return cur ? undefined : cur;
      const n = nMoves(cur); if (n < 1) return;
      const turn = n % 2 ? 'b' : 'w';
      if (cur.clock[turn] - (srvNow() - cur.lastAt) > 0) return;
      cur.clock[turn] = 0; cur.status = 'over'; cur.result = { ...timeoutResult(cur, turn), by: O.user.uid }; return cur;
    });
  } catch (e) { console.error(e); }
  setTimeout(() => { O.claiming = false; }, 1500);
}
async function endBy(result) {
  try {
    await txn('games/' + O.gid, cur => {
      if (!cur || cur.status !== 'active') return cur ? undefined : cur;
      cur.status = 'over'; cur.result = { ...result, by: O.user.uid }; return cur;
    });
  } catch (e) { console.error(e); FZ.say('Amalni bajarib bo‘lmadi: ' + (e.code || e.message), 'bad'); }
}
async function setDraw(v) {
  try {
    await txn('games/' + O.gid, cur => {
      if (!cur || cur.status !== 'active') return cur ? undefined : cur;
      if (v === 'accept') {
        if (cur.draw !== opp(O.color)) return;
        cur.status = 'over'; cur.result = { ...{ win: null, why: 'Kelishuv bo‘yicha durang' }, by: O.user.uid }; return cur;
      }
      cur.draw = v; return cur;
    });
  } catch (e) { console.error(e); }
}

async function onOver(gid, g) {
  if (O.shown[gid]) return; O.shown[gid] = 1;
  const res = g.result || { win: null, why: '' };
  if (!O.color) { FZ.say(`O‘yin tugadi: ${res.why}.`, ''); FZ.render(); return; }
  clearPresence(gid);
  O.sdk.db.remove(O.sdk.db.ref(O.db, 'live/' + gid)).catch(() => {});
  if (isDaily(g.tc)) { O.sdk.db.remove(O.sdk.db.ref(O.db, `udaily/${O.user.uid}/${gid}`)).catch(() => {}); if (res.by === O.user.uid) notify('move', { gid }); }
  if (!res.abort && g.moves) FZ.archAdd({ d: Date.now(), k: 'online', t: (g[opp(O.color)] || {}).nick || 'Raqib', me: O.color, res: res.win === O.color ? 'w' : res.win ? 'l' : 'd', why: res.why, f0: FZ.START, mv: g.moves.split(' ') });
  const me = O.color;
  let d = 0;
  if (!res.abort) d = await finalize(gid, g);
  O.delta = d;
  if (G.phase !== 'online') return;
  FZ.render();
  const ct = cat(g.tc), rt = res.abort ? '' : ` ${CATN[ct]} reytingi: ${O.prof ? myR(ct) : ''} (${d > 0 ? '+' : ''}${d}).`;
  const title = res.abort ? 'Bekor qilindi' : res.win === me ? 'G‘alaba!' : res.win ? 'Mag‘lubiyat' : 'Durang';
  FZ.say(res.abort ? 'O‘yin bekor qilindi.' : res.win === me ? 'Tabriklayman, siz yutdingiz!' : res.win ? 'Bu safar yutqazdingiz. Tahlil qilib ko‘ramizmi?' : 'Durang!', res.win === me ? 'good' : res.win ? 'bad' : '');
  const btns = [['Yangi o‘yin', toLobby, res.abort ? 1 : 0]];
  if (!res.abort) btns.unshift(['Qayta o‘ynash', rematch, 0]);
  if (!res.abort && G.moves.length) btns.unshift(['O‘yin tahlili', review, 1]);
  FZ.modal(title, `${res.why}.${rt}`, btns);
}
async function finalize(gid, g) {
  // Reytingni endi server (Vercel: /api/finish) hisoblaydi va tekshiradi — o'yinchi o'z reytingini o'zgartira olmaydi
  try {
    let j;
    if (window.__FINISH__) j = await window.__FINISH__(gid, O.user.uid);
    else {
      const tok = await O.user.getIdToken();
      const r = await fetch('/api/finish', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ gid }) });
      j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error === 'config' ? 'reyting serveri hali sozlanmagan' : (j.error || 'server ' + r.status));
    }
    await loadProfile();
    O.dcat = j.cat;
    if (j.invalid) FZ.say('Bu o‘yin natijasi tekshiruvdan o‘tmadi, reyting o‘zgarmadi.', 'bad');
    return j.delta || 0;
  } catch (e) { console.error(e); FZ.say('Reytingni saqlab bo‘lmadi: ' + (e.message || e.code), 'bad'); return 0; }
}
function review() {
  G.fromOnline = true; G.me = O.color || G.me;
  FZ.startReview();
}
function reviewHist(h) {
  const R = replay(h.moves || '');
  G.hist = R.hist; G.sans = R.sans; G.moves = R.moves; G.st = R.st; G.me = h.color; G.flip = h.color === 'b';
  G.fromOnline = true; FZ.startReview();
}
function toLobby() {
  if (O.rmWait) cancelRematch();
  stopListen(); O.gid = null; O.g = null; O.R = null; O.moveStr = null;
  open();
}

/* ---------- Raqib uzilib qolishi (presence) ---------- */
function setPresence(gid) {
  const { db } = O.sdk; O.presSet = gid;
  const r = db.ref(O.db, `games/${gid}/pres/${O.color}`);
  db.set(r, { on: true, at: db.serverTimestamp() }).catch(() => {});
  db.onDisconnect(r).set({ on: false, at: db.serverTimestamp() }).catch(() => {});
}
function clearPresence(gid) {
  if (!O.color) return;
  const { db } = O.sdk;
  db.onDisconnect(db.ref(O.db, `games/${gid}/pres/${O.color}`)).cancel().catch(() => {});
}
function rePresence() { if (O.g && O.g.status === 'active' && O.color && O.gid) setPresence(O.gid); }
const DISC = 60; // soniya
function oppGone() {
  const g = O.g; if (!g || g.status !== 'active' || !O.color || isDaily(g.tc)) return null;
  const p = g.pres && g.pres[opp(O.color)];
  if (!p || p.on !== false) return null;
  return Math.max(0, DISC - Math.floor((srvNow() - (p.at || srvNow())) / 1000));
}

/* ---------- Tayyor xabarlar ---------- */
const PHRASES = ['Salom!', 'Omad!', 'Yaxshi yurish!', 'Rahmat!', 'Ups!', 'Kechirasiz', 'Yaxshi o‘yin!', 'Yana o‘ynaymizmi?'];
function readChat(g) {
  const list = g.chat ? Object.entries(g.chat).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)).map(x => x[1]) : [];
  if (O.chatN == null) { O.chatN = list.length; O.chat = list; return; }
  for (const m of list.slice(O.chatN)) {
    if (PHRASES[m.k] == null) continue;
    if (O.g && O.color && m.c !== O.color && isBlocked(O.g[m.c] && O.g[m.c].uid)) continue;
    O.bub[m.c] = { k: m.k, at: Date.now() };
    if (m.c !== O.color) FZ.snd(false);
  }
  O.chatN = list.length; O.chat = list;
}
async function sendChat(k) {
  if (!O.gid || !O.color || Date.now() - (O.lastChat || 0) < 1500) return;
  O.lastChat = Date.now();
  const { db } = O.sdk; const r = db.push(db.ref(O.db, `games/${O.gid}/chat`));
  try { await db.set(r, { c: O.color, k, t: db.serverTimestamp() }); } catch (e) { console.error(e); }
}

/* ---------- Qayta o'ynash ---------- */
async function rematch() {
  const g = O.g; if (!g || g.status !== 'over' || !O.color) return;
  if (g.rematch && g.rematch.by !== O.color && g.rematch.st === 'offer') { acceptRematch(); return; }
  const { db } = O.sdk; const old = O.gid;
  try {
    const gref = db.push(db.ref(O.db, 'games'));
    const color = opp(O.color);
    const ng = { status: 'waiting', mode: 'rematch', tc: g.tc, moves: '', created: db.serverTimestamp() };
    ng[color] = meP(g.tc);
    await db.set(gref, ng);
    db.onDisconnect(gref).remove();
    await db.set(db.ref(O.db, `games/${old}/rematch`), { by: O.color, gid: gref.key, st: 'offer' });
    O.rmWait = { gid: gref.key, old };
    const off = db.onValue(db.ref(O.db, 'games/' + gref.key), snap => {
      const v = snap.val(); if (!O.rmWait || O.rmWait.gid !== gref.key) { off(); return; }
      if (v && v.status === 'active') { off(); db.onDisconnect(gref).cancel().catch(() => {}); O.rmWait = null; listen(gref.key); }
    });
    O.rmOff = off;
    FZ.say('Qayta o‘ynash taklifi yuborildi. Raqib javobini kutyapmiz…'); FZ.render();
  } catch (e) { console.error(e); FZ.say('Taklif yuborib bo‘lmadi: ' + (e.code || e.message), 'bad'); }
}
async function cancelRematch() {
  const w = O.rmWait; if (!w) return; O.rmWait = null; if (O.rmOff) O.rmOff();
  const { db } = O.sdk;
  await db.remove(db.ref(O.db, 'games/' + w.gid)).catch(() => {});
  await db.set(db.ref(O.db, `games/${w.old}/rematch`), null).catch(() => {});
}
async function acceptRematch() {
  const rm = O.g && O.g.rematch; if (!rm) return;
  const ok = await join(rm.gid);
  if (!ok) FZ.say('Taklif eskirgan.', 'bad');
}
async function declineRematch() {
  const { db } = O.sdk;
  await db.set(db.ref(O.db, `games/${O.gid}/rematch/st`), 'no').catch(() => {});
}

/* ---------- Ko'rinish ---------- */
const GSVG = '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const inGame = () => !!(O.g && O.g.status !== 'waiting' && O.gid);
function busy() { return !!(O.g && O.g.status === 'active' && O.gid && O.color && !isDaily(O.g.tc)); }
function canMove() { return inGame() && O.g.status === 'active' && !O.pending && G.st.t === O.color; }

function open() {
  dbOn(); loadExtras();
  G.fromOnline = false;
  if (!inGame()) { G.st = FZ.fromFen(FZ.START); G.last = null; G.over = null; G.sel = -1; G.hint = null; G.me = 'w'; G.flip = false; G.hist = []; G.sans = []; G.moves = []; }
  FZ.setPhase('online'); FZ.render();
  if (!inGame()) FZ.say(O.user && O.prof ? 'Vaqt nazoratini tanlang va raqib qidiring yoki do‘stingizni taklif qiling.' : 'Onlayn o‘ynash uchun Google hisobingiz bilan kiring.');
}
function paintAll() { paintAccount(); if (G.phase === 'online') FZ.render(); if (G.phase === 'profile') renderProfile(); if (G.phase === 'leader') renderLeader(); }

function paintAccount() {
  const el = $('#acct'); if (!el) return;
  if (O.err) { el.innerHTML = ''; return; }
  if (!O.ready) { el.innerHTML = '<small>Ulanmoqda…</small>'; return; }
  if (!O.user) { el.innerHTML = '<button id="aIn">Google orqali kirish</button>'; $('#aIn').onclick = signIn; return; }
  el.innerHTML = `${O.prof ? `<b>${esc(O.prof.nick)}</b><small>Reyting: ${O.prof.rating}</small>` : '<small>Nik tanlanmagan</small>'}<button id="aProf">Profil</button> · <button id="aOut">Chiqish</button>`;
  $('#aOut').onclick = signOutNow; $('#aProf').onclick = () => openProfile();
}

function bar(col) {
  const g = O.g;
  if (inGame()) {
    const p = g[col] || {}; const mine = col === O.color;
    const name = `<b>${esc(p.nick || '…')}</b><span>(${p.rating ?? ''})${mine ? ' · siz' : ''}</span>`;
    const r = remain(col), n = nMoves(g), on = g.status === 'active' && (n % 2 ? 'b' : 'w') === col;
    const bb = O.bub && O.bub[col] && Date.now() - O.bub[col].at < 5000 ? `<span class="chatb">${esc(PHRASES[O.bub[col].k])}</span>` : '';
    const gone = col !== O.color && oppGone() != null ? '<span class="offl">uzildi</span>' : '';
    return { name: name + gone + bb, clk: `<div class="clk${on ? ' on' : ''}${r < 20000 ? ' low' : ''}" id="clk-${col}">${fmt(r)}</div>` };
  }
  const mine = col === 'w';
  return { name: mine ? `<b>${esc(O.prof ? O.prof.nick : 'Siz')}</b>${O.prof ? `<span>(${O.prof.rating})</span>` : ''}` : '<b>Raqib</b>', clk: '' };
}
const fmt = ms => {
  ms = Math.max(0, ms);
  if (ms >= 3600000) return `${Math.floor(ms / 3600000)} soat ${Math.floor(ms % 3600000 / 60000)} daq`;
  if (ms < 20000) return `0:${String(Math.floor(ms / 1000)).padStart(2, '0')}.${Math.floor(ms % 1000 / 100)}`;
  const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function render() {
  const el = $('#online'), ctl = $('#octl');
  if (O.err) {
    el.innerHTML = `<div class="card2"><h3>Onlayn rejim sozlanmagan</h3><p>${O.err === 'config'
      ? 'firebase-config.js fayliga Firebase loyihangiz sozlamalarini qo‘ying (README.md faylida yo‘riqnoma bor).'
      : 'Firebase kutubxonasini yuklab bo‘lmadi. Internet aloqasini tekshirib, sahifani yangilang.'}</p></div>`;
    ctl.hidden = true; return;
  }
  if (!O.ready) { el.innerHTML = '<p class="pnote"><span class="spin"></span>Ulanmoqda…</p>'; ctl.hidden = true; return; }
  if (!O.user) {
    el.innerHTML = `<div class="card2"><h3>Onlayn o‘ynash</h3><p>Boshqa o‘yinchilar bilan jonli o‘ynang. Kirish uchun Google hisobingiz kifoya — parol kerak emas.</p>
      <button class="gbtn" id="oIn">${GSVG}Google orqali kirish</button>${O.authErr ? `<div class="err">${esc(O.authErr)}</div>` : ''}</div>`;
    $('#oIn').onclick = signIn; ctl.hidden = true; return;
  }
  if (!O.prof) {
    el.innerHTML = `<div class="card2"><h3>Nik tanlang</h3><p>Boshqa o‘yinchilar sizni shu nom bilan ko‘radi. 3–16 belgi: lotin harflari, raqamlar yoki _.</p>
      <input class="inp" id="oNick" maxlength="16" autocomplete="off" placeholder="masalan: Ace_77">
      ${O.nickErr ? `<div class="err">${esc(O.nickErr)}</div>` : ''}${O.authErr ? `<div class="err">${esc(O.authErr)}</div>` : ''}
      <button class="bigbtn" id="oSave">Saqlash</button></div>`;
    const inp = $('#oNick');
    $('#oSave').onclick = () => saveNick(inp.value);
    inp.onkeydown = e => { if (e.key === 'Enter') saveNick(inp.value); };
    ctl.hidden = true; return;
  }
  if (inGame()) { renderGame(el, ctl); return; }
  if (O.tv) { renderTour(el, ctl); return; }
  renderLobby(el); ctl.hidden = true;
}

function renderLobby(el) {
  const p = O.prof;
  let h = (navigator.onLine === false ? '<div class="offer">Internet yo‘q. Onlayn o‘yin uchun internetga ulaning. Murabbiy bilan o‘yin, masalalar va darslar internetsiz ham ishlaydi.</div>' : '') + `<div class="card2 prof"><div><b>${esc(p.nick)}</b><br><small>${p.w || 0} g‘alaba · ${p.d || 0} durang · ${p.l || 0} mag‘lubiyat</small></div>
    <div><div class="r">${myR(cat(tcOf(TCO[O.tcI])))}</div><small>${CATN[cat(tcOf(TCO[O.tcI]))]} reytingi</small></div></div>
    <div class="rtrow">${Object.keys(CATN).map(c => `<span><small>${CATN[c]}</small><b>${myR(c)}</b></span>`).join('')}</div>`;
  if (O.seek) {
    h += `<div class="card2"><h3><span class="spin"></span>Raqib qidirilmoqda…</h3><p>Vaqt nazorati: ${TCO[O.tcI][1]} (${TCO[O.tcI][0]}). Shu vaqtni tanlagan o‘yinchi topilishi bilan o‘yin boshlanadi.</p>
      <button class="bigbtn sec" id="oCancel">Bekor qilish</button></div>`;
  } else if (O.invite) {
    if (O.invite.to) h += `<div class="card2"><h3><span class="spin"></span>${esc(O.invite.to.nick)} kutilmoqda…</h3><p>Taklif yuborildi (${TCO[O.tcI][1]}). Do‘stingiz qabul qilishi bilan o‘yin boshlanadi.</p><button class="bigbtn sec" id="oCancel">Bekor qilish</button></div>`;
    else h += `<div class="card2"><h3>Do‘stingizni taklif qiling</h3><p>Shu havolani do‘stingizga yuboring (${TCO[O.tcI][1]}). U havolani ochib, Google bilan kirsa, o‘yin boshlanadi.</p>
      <div class="link"><input class="inp" id="oUrl" readonly value="${esc(O.invite.url)}"><button id="oCopy">Nusxa</button></div>
      <p><span class="spin"></span>Do‘stingiz kutilmoqda…</p><button class="bigbtn sec" id="oCancel">Bekor qilish</button></div>`;
  } else {
    h += `<div class="row"><span>Vaqt nazorati</span></div><div class="tcs" id="oTcs">${TCO.map(([n, l], i) => `<button data-t="${i}" class="${i === O.tcI ? 'on' : ''}">${l}<span>${n}</span></button>`).join('')}</div>
      <button class="bigbtn" id="oSeek">Raqib qidirish</button><button class="bigbtn sec" id="oInv">Do‘stni taklif qilish</button>`;
  }
  const onF = (O.friends || []).filter(f => f.on);
  if (!O.seek && !O.invite) h += `<div class="row" style="margin-top:14px"><span>Do‘stlar</span></div>${O.friends && O.friends.length ? (onF.length ? friendRows(onF, 1) : '<p class="pnote">Hozir onlayn do‘stlar yo‘q.</p>') : '<p class="pnote">Do‘stlarni Profil sahifasida nik orqali qo‘shasiz.</p>'}`;
  if (!O.seek && !O.invite) h += lobbyExtras();
  h += `<div class="row" style="margin-top:14px"><span>Oxirgi o‘yinlar</span></div>`;
  h += O.hist.length ? O.hist.map((x, i) => {
    const c = x.res === 'w' ? ['#4fae6f', '✓'] : x.res === 'l' ? ['#de3f2c', '✗'] : ['#7a7168', '='];
    return `<button class="hrow" data-h="${i}" style="width:100%;text-align:left"><i style="background:${c[0]}">${c[1]}</i><span>${esc(x.opp)} (${x.oppR})<br><small>${esc(x.tc)} · ${esc(x.why)}</small></span><span style="color:${x.delta > 0 ? '#6cc58a' : x.delta < 0 ? '#ef7a62' : 'var(--mut)'}">${x.delta > 0 ? '+' : ''}${x.delta}</span></button>`;
  }).join('') : '<p class="pnote">Hali onlayn o‘yin o‘ynalmadi.</p>';
  if (O.hist.length) h += '<p class="pnote">O‘yinni bossangiz, uning tahlili ochiladi.</p>';
  el.innerHTML = h;
  const b = id => el.querySelector(id);
  if (b('#oCancel')) b('#oCancel').onclick = cancelWaiting;
  if (b('#oCopy')) b('#oCopy').onclick = async () => {
    const inp = b('#oUrl');
    try { await navigator.clipboard.writeText(inp.value); b('#oCopy').textContent = 'Nusxalandi'; } catch (e) { inp.select(); }
  };
  if (b('#oTcs')) b('#oTcs').onclick = e => { const t = e.target.closest('button'); if (!t) return; O.tcI = +t.dataset.t; try { localStorage.setItem('farzin-otc', O.tcI); } catch (er) {} FZ.render(); };
  if (b('#oSeek')) b('#oSeek').onclick = seek;
  if (b('#oInv')) b('#oInv').onclick = invite;
  for (const r of el.querySelectorAll('.hrow')) r.onclick = () => reviewHist(O.hist[+r.dataset.h]);
  bindFriendRows(el); bindExtras(el);
}

function renderGame(el, ctl) {
  const g = O.g, n = nMoves(g), active = g.status === 'active';
  let h = '';
  if (active && O.color && g.draw && g.draw !== O.color) {
    h += `<div class="offer">Raqib durang taklif qildi.<div><button class="ok" id="dYes">Qabul qilish</button><button id="dNo">Rad etish</button></div></div>`;
  } else if (active && O.color && g.draw === O.color) {
    h += '<p class="pnote">Durang taklifi yuborildi. Raqib javobini kutyapmiz…</p>';
  }
  const gone = oppGone();
  if (gone != null) h += `<div class="offer">Raqib ulanishni yo‘qotdi.${gone > 0 ? ` Agar u <b>${gone}</b> soniyada qaytmasa, g‘alabani olishingiz mumkin.` : ' Endi o‘yinni yakunlashingiz mumkin.'}${gone === 0 ? '<div><button class="ok" id="gWin">G‘alabani olish</button><button id="gDraw">Durang</button></div>' : ''}</div>`;
  if (g.status === 'over' && g.rematch && g.rematch.st === 'offer' && g.rematch.by !== O.color && !O.rmWait)
    h += `<div class="offer">Raqib qayta o‘ynashni taklif qilmoqda (ranglar almashadi).<div><button class="ok" id="rmYes">Qabul qilish</button><button id="rmNo">Rad etish</button></div></div>`;
  if (O.rmWait) h += '<div class="offer"><span class="spin"></span>Qayta o‘ynash taklifi yuborildi. Raqib javobini kutyapmiz…<div><button id="rmCancel">Bekor qilish</button></div></div>';
  if (g.status === 'over' && g.result) h += `<div class="card2"><h3>${g.result.abort ? 'Bekor qilindi' : g.result.win === O.color ? 'G‘alaba!' : g.result.win ? 'Mag‘lubiyat' : 'Durang'}</h3><p>${esc(g.result.why)}${O.delta != null && !g.result.abort ? ` · reyting ${O.delta > 0 ? '+' : ''}${O.delta}` : ''}</p></div>`;
  let mh = ''; const s = G.sans;
  for (let j = 0; j < s.length; j += 2) {
    const o = (j / 2) % 2 ? ' o' : '';
    mh += `<div class="n${o}">${j / 2 + 1}.</div><div class="${o}${j === s.length - 1 ? ' cur' : ''}">${FZ.fig(s[j])}</div><div class="${o}${j + 1 === s.length - 1 ? ' cur' : ''}">${s[j + 1] ? FZ.fig(s[j + 1]) : ''}</div>`;
  }
  h += `<div class="moves">${mh || '<div class="empty" style="grid-column:1/-1">Oqlar birinchi yuradi. Soat birinchi yurishdan keyin boshlanadi.</div>'}</div>`;
  if (!O.color) h = `<div class="offer">Siz bu o‘yinni tomosha qilyapsiz.</div>` + h;
  if (O.color && isDaily(g.tc) && active) h = `<p class="pnote">Kunlik o‘yin: har yurishga 1 kun. Yurib bo‘lgach, ro‘yxatga qaytishingiz mumkin — navbat kelganda bildirishnoma keladi.</p>` + h;
  if (O.color) h += `<div class="chips" id="chips">${PHRASES.map((p, i) => `<button data-k="${i}">${esc(p)}</button>`).join('')}</div>`;
  el.innerHTML = h; el.scrollTop = el.scrollHeight;
  const mvs = el.querySelector('.moves'); if (mvs) mvs.scrollLeft = mvs.scrollWidth;
  if ($('#dYes')) { $('#dYes').onclick = () => setDraw('accept'); $('#dNo').onclick = () => setDraw(null); }
  if ($('#gWin')) { $('#gWin').onclick = () => endBy({ win: O.color, why: 'Raqib o‘yinni tark etdi' }); $('#gDraw').onclick = () => endBy({ win: null, why: 'Raqib uzilib qoldi — durang' }); }
  if ($('#rmYes')) { $('#rmYes').onclick = acceptRematch; $('#rmNo').onclick = declineRematch; }
  if ($('#rmCancel')) $('#rmCancel').onclick = async () => { await cancelRematch(); FZ.render(); };
  if ($('#chips')) $('#chips').onclick = e => { const b = e.target.closest('button'); if (b) sendChat(+b.dataset.k); };

  const I = {
    draw: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 7h16v2H4zm0 8h16v2H4z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 2h2v20H5zm3 1h11l-3 5 3 5H8z"/></svg>',
    flip: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l-4 4h3v8h2V8h3zm10 16l4-4h-3V8h-2v8h-3z"/></svg>',
    an: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20h4V10H4zm6 0h4V4h-4zm6 0h4v-7h-4z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5l13 13-1 1L5 6zm12 0l1 1L6 19l-1-1z"/></svg>',
  };
  ctl.hidden = false;
  if (!O.color) {
    ctl.innerHTML = `<button id="cFlip">${I.flip}Aylantirish</button><button id="cOut">${I.x}Chiqish</button><button disabled style="visibility:hidden"></button><button disabled style="visibility:hidden"></button>`;
    $('#cOut').onclick = toLobby;
  } else if (active) {
    const abort = n < 2;
    ctl.innerHTML = `<button id="cDraw" ${abort || g.draw === O.color ? 'disabled' : ''}>${I.draw}Durang</button>
      <button id="cRes">${abort ? I.x + 'Bekor qilish' : I.flag + 'Taslim'}</button>
      <button id="cFlip">${I.flip}Aylantirish</button>${isDaily(g.tc) ? `<button id="cOut">${I.x}Ro‘yxat</button>` : '<button disabled style="visibility:hidden"></button>'}`;
    if ($('#cOut')) $('#cOut').onclick = toLobby;
    $('#cDraw').onclick = () => setDraw(O.color);
    $('#cRes').onclick = () => abort
      ? endBy({ win: null, why: 'O‘yin bekor qilindi', abort: true })
      : FZ.modal('Taslim bo‘lasizmi?', 'O‘yin mag‘lubiyat bilan tugaydi.', [['Yo‘q', null], ['Ha, taslim', () => endBy({ win: opp(O.color), why: `${O.prof.nick} taslim bo‘ldi` }), 1]]);
  } else {
    ctl.innerHTML = `<button id="cAn" ${g.result && g.result.abort || !G.moves.length ? 'disabled' : ''}>${I.an}Tahlil</button>
      <button id="cRm" ${g.result && g.result.abort || O.rmWait ? 'disabled' : ''}>${I.flip}Qayta o‘ynash</button><button id="cFlip">${I.flip}Aylantirish</button><button disabled style="visibility:hidden"></button>
      <button class="new" id="cNew">Yangi o‘yin</button>`;
    $('#cAn').onclick = review; $('#cRm').onclick = rematch;
    $('#cNew').onclick = toLobby;
  }
  $('#cFlip').onclick = () => { G.flip = !G.flip; FZ.render(); };
}

/* ---------- Holat (onlayn/oflayn) va takliflar qutisi ---------- */
/* ---------- Realtime Database ulanishi: kerak bo'lganda yoqiladi, keyin o'chiriladi ---------- */
function dbOn() {
  if (!O.sdk || !O.db) return;
  O.away = 0;
  if (O.dbOn) return;
  const { db } = O.sdk; O.dbOn = true;
  if (db.goOnline) db.goOnline(O.db);
  if (!O.infoOn) {
    O.infoOn = true;
    db.onValue(db.ref(O.db, '.info/serverTimeOffset'), s => { O.offset = s.val() || 0; });
    db.onValue(db.ref(O.db, '.info/connected'), s => { O.conn = !!s.val(); if (O.conn && O.dbOn) { setStatus(); rePresence(); } });
  }
  if (O.user && O.prof) { setStatus(); watchInbox(); watchFriendStatus(); }
}
function dbOff() {
  if (!O.dbOn) return;
  const { db } = O.sdk; O.dbOn = false; O.conn = false;
  stopInbox(); stopFriendWatch();
  if (db.goOffline) db.goOffline(O.db);
  for (const f of O.friends || []) f.on = false;
}
setInterval(() => {
  if (!O.dbOn) return;
  if (G.phase === 'online' || O.rmWait || (O.gid && !(O.g && isDaily(O.g.tc)))) { O.away = 0; return; }
  if (++O.away >= 3) dbOff();
}, 20000);
function setStatus() {
  if (!O.user || !O.prof || !O.sdk || !O.dbOn) return;
  const { db } = O.sdk; const r = db.ref(O.db, 'status/' + O.user.uid);
  db.set(r, { on: true, at: db.serverTimestamp(), nick: O.prof.nick }).catch(() => {});
  db.onDisconnect(r).set({ on: false, at: db.serverTimestamp(), nick: O.prof.nick }).catch(() => {});
}
function stopInbox() { if (O.inboxOff) { O.inboxOff(); O.inboxOff = null; } }
function watchInbox() {
  const { db } = O.sdk; stopInbox(); O.seenInv = O.seenInv || {};
  O.inboxOff = db.onValue(db.ref(O.db, 'inbox/' + O.user.uid), snap => {
    const v = snap.val() || {};
    for (const [gid, inv] of Object.entries(v)) {
      if (O.seenInv[gid]) continue; O.seenInv[gid] = 1;
      if (isBlocked(inv.from)) { db.remove(db.ref(O.db, `inbox/${O.user.uid}/${gid}`)).catch(() => {}); continue; }
      const fresh = srvNow() - (inv.ts || 0) < 3 * 60000;
      if (!fresh || busy()) { db.remove(db.ref(O.db, `inbox/${O.user.uid}/${gid}`)).catch(() => {}); continue; }
      FZ.snd(false);
      FZ.modal('O‘yinga taklif', `${inv.nick} (${inv.rating}) sizni ${inv.tc} o‘yiniga chaqirmoqda.`, [
        ['Rad etish', () => db.remove(db.ref(O.db, `inbox/${O.user.uid}/${gid}`)).catch(() => {})],
        ['Qabul qilish', async () => {
          await db.remove(db.ref(O.db, `inbox/${O.user.uid}/${gid}`)).catch(() => {});
          open(); const ok = await join(gid); if (!ok) FZ.say('Bu taklif eskirgan yoki bekor qilingan.', 'bad');
        }, 1]]);
      break;
    }
  });
}

/* ---------- Do'stlar ---------- */
function watchFriendStatus() {
  stopFriendWatch(); if (!O.dbOn || !O.friends) return;
  const { db } = O.sdk;
  for (const f of O.friends) O.fwOff.push(db.onValue(db.ref(O.db, 'status/' + f.uid), sn => { const v = sn.val(); f.on = !!(v && v.on); paintAll(); }));
}
function stopFriendWatch() { for (const f of O.fwOff || []) f(); O.fwOff = []; }
async function loadFriends() {
  const { fs, db } = O.sdk; stopFriendWatch();
  try {
    const r = await fs.getDocs(fs.query(fs.collection(O.fs, 'users', O.user.uid, 'friends'), fs.orderBy('at', 'desc'), fs.limit(50)));
    const list = r.docs.map(d => ({ uid: d.id, ...d.data() }));
    await Promise.all(list.map(async f => { try { const u = await fs.getDoc(fs.doc(O.fs, 'users', f.uid)); if (u.exists()) { const p = u.data(); f.nick = p.nick; f.rating = p.rating; } } catch (e) {} }));
    O.friends = list;
    loadBlocked();
    watchFriendStatus();
    paintAll();
  } catch (e) { console.error(e); }
}
async function addFriend(nick) {
  const { fs } = O.sdk; nick = (nick || '').trim();
  if (!nick) return;
  try {
    const n = await fs.getDoc(fs.doc(O.fs, 'nicks', nick.toLowerCase()));
    if (!n.exists()) { O.fErr = 'Bunday nikli o‘yinchi topilmadi.'; paintAll(); return; }
    const uid = n.data().uid;
    if (uid === O.user.uid) { O.fErr = 'O‘zingizni do‘st qilib qo‘sha olmaysiz.'; paintAll(); return; }
    await fs.setDoc(fs.doc(O.fs, 'users', O.user.uid, 'friends', uid), { at: fs.serverTimestamp() });
    O.fErr = ''; FZ.say(`${nick} do‘stlar ro‘yxatiga qo‘shildi.`, 'good'); await loadFriends();
  } catch (e) { O.fErr = 'Qo‘shib bo‘lmadi: ' + (e.code || e.message); paintAll(); }
}
async function removeFriend(uid) {
  const { fs } = O.sdk;
  try { await fs.deleteDoc(fs.doc(O.fs, 'users', O.user.uid, 'friends', uid)); await loadFriends(); } catch (e) { console.error(e); }
}
async function challenge(f) {
  if (busy() || O.seek || O.invite) { FZ.say('Avval joriy o‘yin yoki taklifni yakunlang.', 'bad'); return; }
  dbOn();
  const { db } = O.sdk;
  try {
    const gid = await newGame('invite');
    await db.set(db.ref(O.db, `inbox/${f.uid}/${gid}`), { from: O.user.uid, nick: O.prof.nick, rating: myR(cat(tcOf(TCO[O.tcI]))), tc: TCO[O.tcI][1], ts: db.serverTimestamp() });
    O.invite = { gid, url: `${location.origin}${location.pathname}?o=${gid}`, to: f };
    notify('invite', { gid, to: f.uid });
    open(); listen(gid); paintAll();
    FZ.say(`${f.nick} o‘yinga chaqirildi. Javobini kutyapmiz…`);
  } catch (e) { console.error(e); FZ.say('Chaqirib bo‘lmadi: ' + (e.code || e.message), 'bad'); }
}
const friendRows = (list, small) => list.map(f => `<div class="frow"><i class="dot2${f.on ? ' on' : ''}" title="${f.on ? 'onlayn' : 'oflayn'}"></i>
  <button class="fname" data-u="${esc(f.uid)}">${esc(f.nick || '…')} <small>(${f.rating ?? '—'})</small></button>
  <button class="fbtn" data-c="${esc(f.uid)}">Chaqirish</button>${small ? '' : `<button class="fbtn sec" data-r="${esc(f.uid)}" aria-label="O‘chirish">✕</button>`}</div>`).join('');
function bindFriendRows(el) {
  for (const b of el.querySelectorAll('[data-c]')) b.onclick = () => challenge(O.friends.find(f => f.uid === b.dataset.c));
  for (const b of el.querySelectorAll('[data-r]')) b.onclick = () => removeFriend(b.dataset.r);
  for (const b of el.querySelectorAll('.fname')) b.onclick = () => openProfile(b.dataset.u);
}

/* ---------- Reyting jadvali ---------- */
const BOARDS = [['rt.blitz', 'Blits'], ['rt.bullet', 'Bullet'], ['rt.rapid', 'Rapid'], ['rt.daily', 'Kunlik'], ['rating', 'Umumiy'], ['pr', 'Masalalar'], ['rush', 'Poyga']];
const getv = (r, k) => k.split('.').reduce((o, x) => (o ? o[x] : undefined), r);
function openLeader(tab) {
  if (busy()) { FZ.say('Avval joriy onlayn o‘yinni yakunlang.', 'bad'); return; }
  O.lb = { tab: tab || (O.lb && O.lb.tab) || 'rt.blitz', rows: null };
  FZ.setPhase('leader'); renderLeader(); loadLeader();
}
async function loadLeader() {
  if (!O.sdk || !O.user) { renderLeader(); return; }
  const { fs } = O.sdk; const t = O.lb.tab;
  try {
    const r = await fs.getDocs(fs.query(fs.collection(O.fs, 'users'), fs.orderBy(t, 'desc'), fs.limit(50)));
    if (O.lb.tab !== t) return;
    O.lb.rows = r.docs.map(d => ({ uid: d.id, ...d.data() }));
  } catch (e) { console.error(e); O.lb.rows = []; O.lb.err = e.code || e.message; }
  renderLeader();
}
function renderLeader() {
  const el = $('#leaderPage'); if (!el || G.phase !== 'leader') return;
  const tabs = `<div class="gseg lbt">${BOARDS.map(([k, l]) => `<button data-t="${k}" class="${O.lb.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  let body;
  if (O.err) body = '<p class="pnote">Reyting jadvali uchun internet va Firebase ulanishi kerak.</p>';
  else if (!O.ready) body = '<p class="pnote"><span class="spin"></span>Ulanmoqda…</p>';
  else if (!O.user) body = `<div class="card2"><h3>Reyting jadvali</h3><p>Jadvalni ko‘rish uchun Google hisobingiz bilan kiring.</p><button class="gbtn" id="lIn">${GSVG}Google orqali kirish</button></div>`;
  else if (!O.lb.rows) body = '<p class="pnote"><span class="spin"></span>Yuklanmoqda…</p>';
  else if (!O.lb.rows.length) body = '<p class="pnote">Hali hech kim yo‘q. Birinchi bo‘ling!</p>';
  else {
    const t = O.lb.tab;
    body = '<div class="psec lb">' + O.lb.rows.map((r, i) => `<button class="lrow${r.uid === O.user.uid ? ' me' : ''}" data-u="${esc(r.uid)}">
      <span class="rkn${i < 3 ? ' m' + i : ''}">${i + 1}</span><span class="nm">${esc(r.nick)}${t === 'rating' || t.startsWith('rt.') ? `<small>${(r.w || 0) + (r.d || 0) + (r.l || 0)} o‘yin</small>` : ''}</span><b>${getv(r, t) ?? '—'}</b></button>`).join('') + '</div>';
  }
  el.innerHTML = `<div class="phead"><div class="pav">★</div><div><h1>Reyting jadvali</h1><small>Eng kuchli 50 ta o‘yinchi</small></div></div>${tabs}${body}`;
  for (const b of el.querySelectorAll('.lbt button')) b.onclick = () => { O.lb = { tab: b.dataset.t, rows: null }; renderLeader(); loadLeader(); };
  for (const b of el.querySelectorAll('.lrow')) b.onclick = () => openProfile(b.dataset.u);
  if ($('#lIn')) $('#lIn').onclick = signIn;
}

/* ---------- Profil sahifasi (o'ziniki va boshqalarniki) ---------- */
function openProfile(uid) {
  if (busy()) { FZ.say('Avval joriy onlayn o‘yinni yakunlang.', 'bad'); return; }
  O.editNick = false; O.nickErr = ''; O.fErr = '';
  O.pv = uid && (!O.user || uid !== O.user.uid) ? { uid, prof: null, hist: null } : null;
  FZ.setPhase('profile'); renderProfile();
  if (O.pv) loadOther(uid); else if (O.user && O.prof) { loadHistory(); loadFriends(); }
}
async function loadOther(uid) {
  const { fs } = O.sdk;
  try {
    const d = await fs.getDoc(fs.doc(O.fs, 'users', uid));
    const h = await fs.getDocs(fs.query(fs.collection(O.fs, 'users', uid, 'games'), fs.orderBy('at', 'desc'), fs.limit(10)));
    if (!O.pv || O.pv.uid !== uid) return;
    O.pv.prof = d.exists() ? d.data() : {}; O.pv.hist = h.docs.map(x => ({ id: x.id, ...x.data() }));
  } catch (e) { console.error(e); if (O.pv) { O.pv.prof = {}; O.pv.hist = []; } }
  renderProfile();
}
const fdate = t => { if (!t) return ''; const d = t.toDate ? t.toDate() : new Date(t); return isNaN(d) ? '' : `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; };
function histRows(list) {
  return list.map((x, i) => {
    const c = x.res === 'w' ? ['#4fae6f', '✓'] : x.res === 'l' ? ['#de3f2c', '✗'] : ['#6d7893', '='];
    return `<button class="hrow" data-h="${i}" style="width:100%;text-align:left"><i style="background:${c[0]}">${c[1]}</i><span>${esc(x.opp)} (${x.oppR}) · ${x.color === 'w' ? 'oqlar' : 'qoralar'}<br><small>${esc(x.tc)} · ${esc(x.why)} · ${fdate(x.at)}</small></span><span style="color:${x.delta > 0 ? '#6cc58a' : x.delta < 0 ? '#ef7a62' : 'var(--mut)'}">${x.delta > 0 ? '+' : ''}${x.delta}</span></button>`;
  }).join('');
}
function statsHtml(p, puzzleR) {
  const w = p.w || 0, d = p.d || 0, l = p.l || 0, n = w + d + l, pct = x => (n ? (x / n) * 100 : 0);
  return `<div class="pstats">
${Object.keys(CATN).map(c => `<div class="pstat"><span>${CATN[c]}</span><b>${(p.rt && p.rt[c]) || p.rating || '—'}</b></div>`).join('')}
      <div class="pstat"><span>Masala reytingi</span><b>${puzzleR ?? '—'}</b></div>
      <div class="pstat"><span>Poyga rekordi</span><b>${p.rush ?? '—'}</b></div>
      <div class="pstat"><span>Kunlik masala</span><b>${p.dstreak ? p.dstreak + ' kun' : '—'}</b></div>
    </div>
    <div class="psec"><h2>Natijalar · ${n} ta o‘yin</h2>
      <div class="wdl"><i style="width:${pct(w)}%;background:#4fae6f"></i><i style="width:${pct(d)}%;background:#7f8aa3"></i><i style="width:${pct(l)}%;background:#de3f2c"></i></div>
      <div class="wdlk"><span><b>${w}</b> g‘alaba</span><span><b>${d}</b> durang</span><span><b>${l}</b> mag‘lubiyat</span><span><b>${n ? Math.round(pct(w)) : 0}%</b> g‘alaba foizi</span></div></div>`;
}
function renderProfile() {
  const el = $('#profilePage'); if (!el || G.phase !== 'profile') return;
  if (O.err) { el.innerHTML = `<div class="card2"><h3>Profil hozircha ishlamaydi</h3><p>${O.err === 'config' ? 'firebase-config.js sozlanmagan.' : 'Internet yo‘q yoki Firebase’ga ulanib bo‘lmadi. Murabbiy bilan o‘yin, masalalar va darslar internetsiz ham ishlaydi.'}</p></div>`; return; }
  if (!O.ready) { el.innerHTML = '<p class="pnote"><span class="spin"></span>Ulanmoqda…</p>'; return; }
  if (O.pv) {
    const p = O.pv.prof;
    if (!p) { el.innerHTML = '<p class="pnote"><span class="spin"></span>Yuklanmoqda…</p>'; return; }
    const isF = (O.friends || []).some(f => f.uid === O.pv.uid);
    el.innerHTML = `<div class="phead"><div class="pav">${esc((p.nick || '?')[0])}</div><div><h1>${esc(p.nick || 'Noma’lum')}</h1><small>A’zo bo‘lgan sana: ${fdate(p.created) || '—'}</small></div></div>
      ${statsHtml(p, p.pr)}
      <div class="psec"><h2>Oxirgi o‘yinlar</h2>${histRows(O.pv.hist || []) || '<p class="pnote">Hali onlayn o‘yin o‘ynamagan.</p>'}</div>
      <div class="pact">${O.user && O.prof ? `<button class="bigbtn" id="pvCh">O‘yinga chaqirish</button>${isF ? '' : '<button class="bigbtn sec" id="pvAdd">Do‘st qo‘shish</button>'}` : ''}<button class="bigbtn sec" id="pvBack">Orqaga</button>${O.user && O.prof ? `<div class="pvmod"><button id="pvBlock">${isBlocked(O.pv.uid) ? 'Blokdan chiqarish' : 'Bloklash'}</button><button id="pvRep">Shikoyat qilish</button></div>` : ''}</div>`;
    if ($('#pvCh')) $('#pvCh').onclick = () => isBlocked(O.pv.uid) ? FZ.say('Bu o‘yinchi bloklangan.', 'bad') : challenge({ uid: O.pv.uid, nick: p.nick, rating: p.rating });
    if ($('#pvBlock')) $('#pvBlock').onclick = () => toggleBlock(O.pv.uid, p.nick);
    if ($('#pvRep')) $('#pvRep').onclick = () => report(O.pv.uid, p.nick);
    if ($('#pvAdd')) $('#pvAdd').onclick = () => addFriend(p.nick).then(renderProfile);
    $('#pvBack').onclick = () => (O.lb ? openLeader() : openProfile());
    for (const r of el.querySelectorAll('.hrow')) r.onclick = () => { const h = O.pv.hist[+r.dataset.h]; reviewHist({ ...h, color: h.color }); };
    return;
  }
  if (!O.user) {
    el.innerHTML = `<div class="card2"><h3>Profilingiz</h3><p>Reyting, o‘yinlar tarixi, do‘stlar va statistikangizni saqlash uchun Google hisobingiz bilan kiring. Parol kerak emas.</p>
      <button class="gbtn" id="pIn">${GSVG}Google orqali kirish</button>${O.authErr ? `<div class="err">${esc(O.authErr)}</div>` : ''}</div>`;
    $('#pIn').onclick = signIn; return;
  }
  if (!O.prof) {
    el.innerHTML = `<div class="card2"><h3>Xush kelibsiz! Nik tanlang</h3><p>Siz ${esc(O.user.email || '')} hisobi bilan kirdingiz. Boshqa o‘yinchilar sizni nik orqali ko‘radi: 3–16 belgi, lotin harflari, raqamlar yoki _.</p>
      <input class="inp" id="pNick" maxlength="16" autocomplete="off" placeholder="masalan: Ace_77" value="${esc(suggestNick())}">
      ${O.nickErr ? `<div class="err">${esc(O.nickErr)}</div>` : ''}
      <button class="bigbtn" id="pSave">Saqlash</button></div>`;
    const inp = $('#pNick'); inp.focus();
    $('#pSave').onclick = () => saveNick(inp.value);
    inp.onkeydown = e => { if (e.key === 'Enter') saveNick(inp.value); };
    return;
  }
  const p = O.prof;
  const head = O.editNick
    ? `<div style="flex:1"><input class="inp" id="pNick" maxlength="16" value="${esc(p.nick)}" autocomplete="off">${O.nickErr ? `<div class="err">${esc(O.nickErr)}</div>` : ''}
        <div class="pact"><button class="bigbtn" id="pNickOk">Saqlash</button><button class="bigbtn sec" id="pNickNo">Bekor qilish</button></div></div>`
    : `<div><h1>${esc(p.nick)}<button class="pedit" id="pEdit">Nikni o‘zgartirish</button></h1>
        <small>${esc(O.user.email || '')} · faqat siz ko‘rasiz</small><small>A’zo bo‘lgan sana: ${fdate(p.created) || '—'}</small></div>`;
  const games = histRows(O.hist);
  el.innerHTML = `<div class="phead"><div class="pav">${esc((p.nick || '?')[0])}</div>${head}</div>
    ${statsHtml(p, typeof p.pr === 'number' ? p.pr : FZ.P.rating)}
    <div class="psec"><h2>Do‘stlar</h2>
      <div class="link"><input class="inp" id="fNick" maxlength="16" placeholder="Do‘stingizning niki" autocomplete="off"><button id="fAdd">Qo‘shish</button></div>
      ${O.fErr ? `<div class="err">${esc(O.fErr)}</div>` : ''}
      ${O.friends && O.friends.length ? friendRows(O.friends) : '<p class="pnote">Hali do‘st qo‘shilmagan. Do‘stingizning nikini yozib, «Qo‘shish»ni bosing.</p>'}</div>
    <div class="psec"><h2>Oxirgi onlayn o‘yinlar</h2>${games || '<p class="pnote">Hali onlayn o‘yin o‘ynalmadi.</p>'}${games ? '<p class="pnote">O‘yinni bossangiz, uning tahlili ochiladi.</p>' : ''}</div>
    <div class="pact"><button class="bigbtn" id="pPlay">Onlayn o‘ynash</button><button class="bigbtn sec" id="pLb">Reyting jadvali</button><button class="bigbtn sec" id="pOut">Hisobdan chiqish</button></div>`;
  if (O.editNick) {
    const inp = $('#pNick'); inp.focus(); inp.select();
    $('#pNickOk').onclick = () => changeNick(inp.value);
    $('#pNickNo').onclick = () => { O.editNick = false; O.nickErr = ''; renderProfile(); };
    inp.onkeydown = e => { if (e.key === 'Enter') changeNick(inp.value); if (e.key === 'Escape') $('#pNickNo').click(); };
  } else $('#pEdit').onclick = () => { O.editNick = true; O.nickErr = ''; renderProfile(); };
  const fi = $('#fNick'); $('#fAdd').onclick = () => addFriend(fi.value); fi.onkeydown = e => { if (e.key === 'Enter') addFriend(fi.value); };
  bindFriendRows(el);
  $('#pPlay').onclick = () => open();
  $('#pLb').onclick = () => openLeader();
  $('#pOut').onclick = signOutNow;
  for (const r of el.querySelectorAll('.hrow')) r.onclick = () => reviewHist(O.hist[+r.dataset.h]);
}
async function saveStat(obj) {
  if (!O.user || !O.prof) return;
  Object.assign(O.prof, obj);
  try { const { fs } = O.sdk; await fs.updateDoc(fs.doc(O.fs, 'users', O.user.uid), obj); } catch (e) { console.error(e); }
}
function suggestNick() {
  const base = String((O.user && (O.user.displayName || (O.user.email || '').split('@')[0])) || '')
    .normalize('NFKD').replace(/[^A-Za-z0-9_]/g, '').slice(0, 14);
  return base.length >= 3 ? base : '';
}

/* Soatni yangilash va vaqt tugashini tekshirish */
setInterval(() => {
  if (G.phase !== 'online' || !inGame()) return;
  for (const c of 'wb') {
    const el = document.getElementById('clk-' + c); if (!el) continue;
    const r = remain(c), n = nMoves(O.g), on = O.g.status === 'active' && (n % 2 ? 'b' : 'w') === c;
    el.textContent = fmt(r); el.className = 'clk' + (on ? ' on' : '') + (r < 20000 ? ' low' : '');
  }
  const g = O.g;
  const gs = oppGone(); const bubs = O.bub ? Object.values(O.bub).filter(b => Date.now() - b.at < 5000).length : 0;
  const sig = `${gs}|${bubs}`; if (sig !== O.tickSig) { O.tickSig = sig; FZ.render(); }
  if (g.status === 'active' && nMoves(g) >= 1) {
    const turn = nMoves(g) % 2 ? 'b' : 'w';
    if (remain(turn) < -600) claimTimeout();
  }
}, 100);

/* ---------- Server API ---------- */
async function api(name, data) {
  if (window.__API__) return window.__API__(name, data, O.user.uid);
  const tok = await O.user.getIdToken();
  const r = await fetch('/api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error === 'config' ? 'server hali sozlanmagan' : (j.error || 'server ' + r.status));
  return j;
}
function notify(kind, data) { if (window.__FB_MOCK__ || !O.user) return; api('notify', { kind, ...data }).catch(() => {}); }

/* ---------- Bildirishnomalar (push) ---------- */
const pushOn = () => { try { return localStorage.getItem('ace-push') === '1' && typeof Notification !== 'undefined' && Notification.permission === 'granted'; } catch (e) { return false; } };
async function enablePush() {
  if (!firebaseConfig.vapidKey) { FZ.modal('Bildirishnomalar', 'Bildirishnomalarni yoqish uchun firebase-config.js fayliga vapidKey qo‘shilishi kerak (README.md da yo‘riqnoma bor).', [['Yopish', null, 1]]); return; }
  if (!('Notification' in window) || !('serviceWorker' in navigator)) { FZ.say('Bu brauzer bildirishnomalarni qo‘llamaydi. iPhone’da avval saytni ilova sifatida o‘rnating.', 'bad'); return; }
  try {
    const p = await Notification.requestPermission();
    if (p !== 'granted') { FZ.say('Bildirishnomaga ruxsat berilmadi.', 'bad'); return; }
    const m = await import(`${CDN}firebase-messaging.js`);
    if (m.isSupported && !(await m.isSupported())) throw new Error('bu brauzerda qo‘llanmaydi');
    const reg = await navigator.serviceWorker.ready;
    const token = await m.getToken(m.getMessaging(O.app), { vapidKey: firebaseConfig.vapidKey, serviceWorkerRegistration: reg });
    const { fs } = O.sdk;
    await fs.setDoc(fs.doc(O.fs, 'users', O.user.uid, 'push', token.slice(-40).replace(/[^\w-]/g, '_')), { token, at: fs.serverTimestamp(), ua: navigator.userAgent.slice(0, 120) });
    localStorage.setItem('ace-push', '1'); FZ.say('Bildirishnomalar yoqildi. Kunlik o‘yinda navbatingiz kelganda va o‘yinga taklif qilishganda xabar keladi.', 'good'); paintAll();
  } catch (e) { console.error(e); FZ.say('Bildirishnomani yoqib bo‘lmadi: ' + (e.message || e.code), 'bad'); }
}

/* ---------- Bloklash va shikoyat ---------- */
const isBlocked = uid => !!(uid && O.blocked && O.blocked.has(uid));
async function loadBlocked() {
  try { const { fs } = O.sdk; const r = await fs.getDocs(fs.collection(O.fs, 'users', O.user.uid, 'blocked')); O.blocked = new Set(r.docs.map(d => d.id)); }
  catch (e) { console.error(e); O.blocked = O.blocked || new Set(); }
}
async function toggleBlock(uid, nick) {
  const { fs } = O.sdk; const ref = fs.doc(O.fs, 'users', O.user.uid, 'blocked', uid);
  try {
    if (isBlocked(uid)) { await fs.deleteDoc(ref); O.blocked.delete(uid); FZ.say(`${nick} blokdan chiqarildi.`, 'good'); }
    else { await fs.setDoc(ref, { nick: nick || '', at: fs.serverTimestamp() }); (O.blocked = O.blocked || new Set()).add(uid); FZ.say(`${nick} bloklandi: undan takliflar, chat va tasodifiy o‘yinlar kelmaydi.`, 'good'); }
  } catch (e) { FZ.say('Bajarib bo‘lmadi: ' + (e.code || e.message), 'bad'); }
  renderProfile();
}
function report(uid, nick) {
  const send = reason => async () => {
    const { fs } = O.sdk;
    try { await fs.setDoc(fs.doc(O.fs, 'reports', `${O.user.uid}_${Date.now()}`), { from: O.user.uid, target: uid, nick: nick || '', reason, gid: O.gid || null, at: fs.serverTimestamp() }); FZ.say('Shikoyatingiz yuborildi. Rahmat!', 'good'); }
    catch (e) { FZ.say('Yuborib bo‘lmadi: ' + (e.code || e.message), 'bad'); }
  };
  FZ.modal('Shikoyat', `${nick} haqida shikoyat sababini tanlang.`, [['Haqorat / odobsizlik', send('haqorat')], ['Dvigatel (yordamchi dastur) ishlatmoqda', send('dvigatel')], ['Spam / bezovtalik', send('spam')], ['Bekor qilish', null, 1]]);
}

/* ---------- Kunlik o'yinlar, jonli o'yinlar, turnirlar ---------- */
async function loadExtras() {
  if (!O.user || !O.prof || !O.sdk || O.exLoading) return;
  O.exLoading = true;
  const { db, fs } = O.sdk;
  try {
    const [ud, lv, tr] = await Promise.all([
      db.get(db.ref(O.db, 'udaily/' + O.user.uid)).then(s => s.val() || {}).catch(() => ({})),
      db.get(db.ref(O.db, 'live')).then(s => s.val() || {}).catch(() => ({})),
      fs.getDocs(fs.query(fs.collection(O.fs, 'users', O.user.uid, 'tours'), fs.orderBy('at', 'desc'), fs.limit(10))).then(r => r.docs.map(d => ({ tid: d.id, ...d.data() }))).catch(() => []),
    ]);
    const daily = await Promise.all(Object.entries(ud).map(async ([gid, v]) => {
      const g = await db.get(db.ref(O.db, 'games/' + gid)).then(s => s.val()).catch(() => null);
      if (!g || g.status !== 'active') { db.remove(db.ref(O.db, `udaily/${O.user.uid}/${gid}`)).catch(() => {}); return null; }
      const n = nMoves(g), turn = n % 2 ? 'b' : 'w';
      return { gid, ...v, mine: turn === v.color, left: g.clock ? g.clock[turn] - (srvNow() - (g.lastAt || srvNow())) : 0 };
    }));
    O.daily = daily.filter(Boolean).sort((a, b) => (b.mine - a.mine) || (a.left - b.left));
    O.live = Object.entries(lv).map(([gid, v]) => ({ gid, ...v })).filter(x => srvNow() - (x.at || 0) < 3 * 3600000 && x.gid !== O.gid).sort((a, b) => b.at - a.at).slice(0, 8);
    O.tours = tr;
  } finally { O.exLoading = false; }
  paintAll();
}
function lobbyExtras() {
  let h = '';
  const dl = O.daily || [];
  h += `<div class="row" style="margin-top:14px"><span>Kunlik o‘yinlarim</span></div>`;
  h += dl.length ? dl.map(d => `<button class="hrow xrow" data-dg="${esc(d.gid)}"><i style="background:${d.mine ? '#d6ae3a' : '#6d7893'}">${d.mine ? '!' : '…'}</i><span>${esc(d.opp)} · ${d.color === 'w' ? 'oqlar' : 'qoralar'}<br><small>${d.mine ? `Navbat sizda · ${fmt(d.left)} qoldi` : 'Raqib navbati'}</small></span><span>Ochish</span></button>`).join('')
    : '<p class="pnote">Kunlik o‘yin yo‘q. Vaqt nazoratidan “1 kun”ni tanlang — har yurishga 1 kun beriladi.</p>';
  if (!pushOn()) h += `<button class="bigbtn sec" id="xPush">🔔 Bildirishnomalarni yoqish</button>`;
  h += `<div class="row" style="margin-top:14px"><span>Turnirlar</span></div>
    <div class="card2 xtour"><p>Do‘stlaringiz bilan doiraviy turnir: har kim har kim bilan bir martadan o‘ynaydi. Vaqt nazorati — yuqorida tanlangani (${TCO[O.tcI][1]}).</p>
      <div class="link"><input class="inp" id="xTName" maxlength="40" placeholder="Turnir nomi"><button id="xTNew">Yaratish</button></div>
      <div class="link"><input class="inp" id="xTCode" maxlength="40" placeholder="Turnir kodi"><button id="xTJoin">Qo‘shilish</button></div>
      ${O.tErr ? `<div class="err">${esc(O.tErr)}</div>` : ''}</div>`;
  if ((O.tours || []).length) h += O.tours.map(t => `<button class="hrow xrow" data-tv="${esc(t.tid)}"><i style="background:#45608c">🏆</i><span>${esc(t.name)}<br><small>kod: ${esc(t.tid)}</small></span><span>Ochish</span></button>`).join('');
  if ((O.live || []).length) {
    h += `<div class="row" style="margin-top:14px"><span>Jonli o‘yinlar</span></div>`;
    h += O.live.map(x => `<button class="hrow xrow" data-sp="${esc(x.gid)}"><i style="background:#c0392b">●</i><span>${esc(x.w.nick)} (${x.w.rating}) — ${esc(x.b.nick)} (${x.b.rating})<br><small>${esc(x.tc)}</small></span><span>Tomosha</span></button>`).join('');
  }
  return h;
}
function bindExtras(el) {
  for (const b of el.querySelectorAll('[data-dg]')) b.onclick = () => { if (!busy()) listen(b.dataset.dg); };
  for (const b of el.querySelectorAll('[data-sp]')) b.onclick = () => { if (!busy()) { listen(b.dataset.sp); FZ.say('Tomosha rejimi: o‘yin jonli ko‘rsatiladi.'); } };
  for (const b of el.querySelectorAll('[data-tv]')) b.onclick = () => openTour(b.dataset.tv);
  const q = id => el.querySelector(id);
  if (q('#xPush')) q('#xPush').onclick = enablePush;
  if (q('#xTNew')) q('#xTNew').onclick = async () => {
    O.tErr = ''; const name = q('#xTName').value.trim();
    try { const j = await api('tour', { action: 'create', name, tc: tcOf(TCO[O.tcI]) }); await loadExtras(); openTour(j.tid); }
    catch (e) { O.tErr = 'Yaratib bo‘lmadi: ' + e.message; paintAll(); }
  };
  if (q('#xTJoin')) q('#xTJoin').onclick = async () => {
    O.tErr = ''; const tid = q('#xTCode').value.trim();
    if (!tid) return;
    try { await api('tour', { action: 'join', tid }); await loadExtras(); openTour(tid); }
    catch (e) { O.tErr = 'Qo‘shilib bo‘lmadi: ' + e.message; paintAll(); }
  };
}

/* ---------- Turnir sahifasi ---------- */
async function openTour(tid) {
  O.tv = tid; O.tour = null; open(); await loadTour();
}
async function loadTour() {
  const tid = O.tv; if (!tid) return;
  const { fs, db } = O.sdk;
  try {
    const d = await fs.getDoc(fs.doc(O.fs, 'tournaments', tid));
    if (O.tv !== tid) return;
    if (!d.exists()) { O.tv = null; O.tErr = 'Bunday turnir topilmadi.'; paintAll(); return; }
    const T = d.data(); T.gs = {};
    await Promise.all((T.pairs || []).filter(p => p.gid && !p.res && (p.w === O.user.uid || p.b === O.user.uid)).map(async p => {
      const g = await db.get(db.ref(O.db, 'games/' + p.gid)).then(s => s.val()).catch(() => null);
      T.gs[p.gid] = g ? { status: g.status, mineW: g.w && g.w.uid === O.user.uid, mineB: g.b && g.b.uid === O.user.uid, abort: !!(g.result && g.result.abort) } : null;
    }));
    O.tour = T;
  } catch (e) { console.error(e); O.tErr = e.code || e.message; }
  paintAll();
}
function renderTour(el, ctl) {
  const T = O.tour, me = O.user.uid; ctl.hidden = true;
  if (!T) { el.innerHTML = '<p class="pnote"><span class="spin"></span>Turnir yuklanmoqda…</p>'; return; }
  const nickOf = uid => (T.players.find(p => p.uid === uid) || {}).nick || '?';
  const pts = {}; for (const p of T.players) pts[p.uid] = { n: 0, pts: 0 };
  for (const p of T.pairs || []) if (p.res) {
    pts[p.w].n++; pts[p.b].n++;
    if (p.res === 'w') pts[p.w].pts += 1; else if (p.res === 'b') pts[p.b].pts += 1; else { pts[p.w].pts += 0.5; pts[p.b].pts += 0.5; }
  }
  const table = T.players.slice().sort((a, b) => pts[b.uid].pts - pts[a.uid].pts || pts[a.uid].n - pts[b.uid].n);
  const st = { open: 'Ro‘yxatdan o‘tish davom etmoqda', run: 'Turnir davom etmoqda', done: 'Turnir yakunlandi' }[T.status];
  let h = `<div class="card2"><h3>🏆 ${esc(T.name)}</h3><p>${st} · ${esc(T.tc.label)} · ${T.players.length} o‘yinchi</p>
    <div class="link"><input class="inp" readonly value="${esc(O.tv)}" id="xTid"><button id="xTCopy">Kodni nusxalash</button></div>
    ${T.status === 'open' ? `<p class="pnote">Do‘stlaringizga shu kodni yuboring: Onlayn → Turnirlar → “Qo‘shilish”.</p>` : ''}
    ${T.status === 'open' && T.owner === me ? `<button class="bigbtn" id="xTStart" ${T.players.length < 2 ? 'disabled' : ''}>Turnirni boshlash</button>` : ''}
    ${O.tErr ? `<div class="err">${esc(O.tErr)}</div>` : ''}</div>`;
  h += `<div class="row"><span>Natijalar jadvali</span></div><div class="psec lb">${table.map((p, i) => `<div class="lrow${p.uid === me ? ' me' : ''}"><span class="rkn${i < 3 && T.status !== 'open' ? ' m' + i : ''}">${i + 1}</span><span class="nm">${esc(p.nick)}<small>${pts[p.uid].n} o‘yin</small></span><b>${pts[p.uid].pts}</b></div>`).join('')}</div>`;
  const mine = (T.pairs || []).map((p, i) => ({ ...p, i })).filter(p => p.w === me || p.b === me);
  if (mine.length) {
    h += `<div class="row" style="margin-top:12px"><span>Mening o‘yinlarim</span></div>`;
    h += mine.map(p => {
      const col = p.w === me ? 'w' : 'b', op = nickOf(col === 'w' ? p.b : p.w), gs = p.gid ? T.gs[p.gid] : null;
      let act = '';
      if (p.res) act = `<b>${p.res === 'd' ? '½' : p.res === col ? '1' : '0'}</b>`;
      else if (!p.gid || !gs || gs.abort) act = `<button data-pp="${p.i}">Boshlash</button>`;
      else if (gs.status === 'waiting') act = (col === 'w' ? gs.mineW : gs.mineB) ? `<button data-pw="${esc(p.gid)}">Kutish</button>` : `<button data-pj="${esc(p.gid)}">Qo‘shilish</button>`;
      else if (gs.status === 'active') act = `<button data-pw="${esc(p.gid)}">Ochish</button>`;
      else act = '<small>natija hisoblanmoqda</small>';
      return `<div class="trow2"><span>${p.r}-tur · ${esc(op)} · ${col === 'w' ? 'oqlar' : 'qoralar'}</span>${act}</div>`;
    }).join('');
  }
  if ((T.pairs || []).length) h += `<details class="tall"><summary>Barcha juftliklar</summary>${T.pairs.map(p => `<div class="trow2"><span>${p.r}-tur: ${esc(nickOf(p.w))} — ${esc(nickOf(p.b))}</span><b>${p.res ? (p.res === 'w' ? '1–0' : p.res === 'b' ? '0–1' : '½–½') : '—'}</b></div>`).join('')}</details>`;
  h += `<div class="pact"><button class="bigbtn sec" id="xTRef">Yangilash</button><button class="bigbtn sec" id="xTBack">Orqaga</button></div>`;
  el.innerHTML = h;
  const q = id => el.querySelector(id);
  q('#xTBack').onclick = () => { O.tv = null; O.tour = null; O.tErr = ''; loadExtras(); paintAll(); };
  q('#xTRef').onclick = () => { O.tErr = ''; loadTour(); };
  q('#xTCopy').onclick = async () => { try { await navigator.clipboard.writeText(O.tv); q('#xTCopy').textContent = 'Nusxalandi'; } catch (e) { q('#xTid').select(); } };
  if (q('#xTStart')) q('#xTStart').onclick = async () => { try { await api('tour', { action: 'start', tid: O.tv }); } catch (e) { O.tErr = e.message; } loadTour(); };
  for (const b of el.querySelectorAll('[data-pp]')) b.onclick = () => playPair(+b.dataset.pp);
  for (const b of el.querySelectorAll('[data-pj]')) b.onclick = async () => { const ok = await join(b.dataset.pj); if (!ok) { O.tErr = 'Qo‘shilib bo‘lmadi.'; loadTour(); } };
  for (const b of el.querySelectorAll('[data-pw]')) b.onclick = () => listen(b.dataset.pw);
}
async function playPair(i) {
  const T = O.tour, p = T.pairs[i], me = O.user.uid, tid = O.tv;
  if (busy()) return;
  const col = p.w === me ? 'w' : 'b', opUid = col === 'w' ? p.b : p.w, opNick = (T.players.find(x => x.uid === opUid) || {}).nick || '';
  const { db } = O.sdk;
  try {
    const gref = db.push(db.ref(O.db, 'games'));
    const g = { status: 'waiting', mode: 'tour', t: tid, p: i, tc: T.tc, moves: '', created: db.serverTimestamp() };
    g[col] = meP(T.tc);
    await db.set(gref, g);
    await api('tour', { action: 'setgid', tid, p: i, gid: gref.key });
    await db.set(db.ref(O.db, `inbox/${opUid}/${gref.key}`), { from: me, nick: O.prof.nick, rating: myR(cat(T.tc)), tc: `${T.tc.label} (turnir)`, ts: db.serverTimestamp() });
    notify('invite', { gid: gref.key, to: opUid });
    O.invite = { gid: gref.key, url: `${location.origin}${location.pathname}?o=${gref.key}`, to: { uid: opUid, nick: opNick } };
    O.tv = null; listen(gref.key); paintAll();
    FZ.say(`${opNick} turnir o‘yiniga chaqirildi. U qabul qilishi yoki turnir sahifasidan qo‘shilishi bilan o‘yin boshlanadi.`);
  } catch (e) { console.error(e); O.tErr = 'O‘yinni yaratib bo‘lmadi: ' + e.message; loadTour(); }
}

addEventListener('online', () => paintAll()); addEventListener('offline', () => paintAll());
FZ.on = { open, render, bar, canMove, move, busy, openProfile, puzzleRated, openLeader, saveStat, prof: () => O.prof, isMyTurn: () => inGame() && O.g.status === 'active' && G.st.t === O.color, isActive: () => inGame() && O.g.status === 'active' && !!O.color };
const rNew = document.getElementById('rNew');
if (rNew) { const old = rNew.onclick; rNew.onclick = () => (G.fromOnline ? (G.fromOnline = false, toLobby()) : old && old()); }
if (location.hash === '#onlayn' || new URLSearchParams(location.search).get('o')) open();
else if (location.hash === '#profil') openProfile();
else if (location.hash === '#reyting') openLeader();
paintAccount();
boot();
