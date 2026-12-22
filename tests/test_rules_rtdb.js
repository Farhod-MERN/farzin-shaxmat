// Realtime Database qoidalarining mantiqiy testi (Firebase emulyatorisiz).
// Qoida ifodalari JavaScript sifatida hisoblanadi: data/newData/root — snapshot obyektlari.
const fs = require('fs'), path = require('path');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8')).rules;
String.prototype.beginsWith = String.prototype.startsWith;
String.prototype.contains = String.prototype.includes;
const clone = o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
function at(tree, p) { let x = tree; for (const k of p.split('/').filter(Boolean)) { if (x == null || typeof x !== 'object') return null; x = x[k]; } return x === undefined ? null : x; }
class Snap {
  constructor(tree, p) { this.tree = tree; this.p = p; }
  v() { return at(this.tree, this.p); }
  child(q) { return new Snap(this.tree, (this.p ? this.p + '/' : '') + q); }
  parent() { return new Snap(this.tree, this.p.split('/').slice(0, -1).join('/')); }
  val() { const v = this.v(); if (v !== null && typeof v === 'object') throw new Error('val() obyektda: ' + this.p); return v; }
  exists() { const v = this.v(); return v !== null && !(typeof v === 'object' && !Object.keys(v).length); }
  isString() { return typeof this.v() === 'string'; }
  isNumber() { return typeof this.v() === 'number'; }
  hasChild(q) { return this.child(q).exists(); }
}
function setAt(tree, p, val) {
  const ks = p.split('/').filter(Boolean); let x = tree;
  for (let i = 0; i < ks.length - 1; i++) { if (x[ks[i]] == null || typeof x[ks[i]] !== 'object') x[ks[i]] = {}; x = x[ks[i]]; }
  if (val === null) delete x[ks[ks.length - 1]]; else x[ks[ks.length - 1]] = clone(val);
}
function evalRule(expr, ctx) {
  try { return !!Function('auth', 'data', 'newData', 'root', 'now', '$gid', '$cid', `return (${expr});`)(ctx.auth, ctx.data, ctx.newData, ctx.root, ctx.now, ctx.$gid, ctx.$cid); }
  catch (e) { return false; } // RTDB: xato = rad etish
}
// games/<gid>/... yo'liga yozish: .write (yuqoridan) + yozilgan qism ichidagi .validate
function canWrite(db, writePath, value, uid, now) {
  const after = clone(db); setAt(after, writePath, value);
  const ks = writePath.split('/'); const gid = ks[1];
  const gp = 'games/' + gid;
  const ctx = { auth: uid ? { uid } : null, root: new Snap(db, ''), now, $gid: gid,
    data: new Snap(db, gp), newData: new Snap(after, gp) };
  if (!evalRule(R.games.$gid['.write'], ctx)) return false;
  // .validate: yozilgan joy va uning ichidagi tugunlar (null bo'lmaganlari)
  const inWrite = p => p === writePath || p.startsWith(writePath + '/') || writePath.startsWith(p + '/') && false;
  const resP = gp + '/result';
  if ((inWrite(resP) || writePath === gp) && at(after, resP) !== null) {
    if (!evalRule(R.games.$gid.result['.validate'], { ...ctx, data: new Snap(db, resP), newData: new Snap(after, resP) })) return false;
  }
  const chat = at(after, gp + '/chat') || {};
  for (const cid of Object.keys(chat)) {
    const cp = gp + '/chat/' + cid;
    if (!(cp === writePath || cp.startsWith(writePath + '/'))) continue;
    if (!evalRule(R.games.$gid.chat.$cid['.validate'], { ...ctx, $cid: cid, data: new Snap(db, cp), newData: new Snap(after, cp) })) return false;
  }
  return true;
}
// ---- Stsenariylar ----
const T0 = 1_700_000_000_000;
const A = 'uA', B = 'uB', C = 'uC';
const tc = { base: 180000, inc: 2000, label: '3+2' };
const waiting = { status: 'waiting', mode: 'seek', tc, moves: '', turn: 'w', w: { uid: A, nick: 'Ali', rating: 1200 } };
const active = (o = {}) => ({ ...clone(waiting), status: 'active', b: { uid: B, nick: 'Vali', rating: 1200 }, clock: { w: 180000, b: 180000 }, lastAt: T0, ...o });
const db = g => ({ games: { g1: g } });
let ok = 0, bad = 0;
function t(name, expect, dbv, p, val, uid, now = T0 + 1000) {
  const r = canWrite(dbv, p, val, uid, now);
  if (r === expect) ok++; else { bad++; console.log('FAIL', name, 'kutilgan', expect, 'chiqdi', r); }
}
const G = 'games/g1';
const mv = (g, o) => ({ ...clone(g), ...o });
// 1. Yaratish
t('yaratish', true, { games: {} }, G, waiting, A);
t('yaratish: turn yo‘q', false, { games: {} }, G, { ...waiting, turn: undefined }, A);
t('yaratish: boshqaning nomidan', false, { games: {} }, G, waiting, B);
t('yaratish: kirmagan', false, { games: {} }, G, waiting, null);
// 2. Qo'shilish
const joined = { ...active(), lastAt: T0 + 1000 };
t('qo‘shilish', true, db(waiting), G, joined, B, T0 + 1000);
t('qo‘shilish: soat noto‘g‘ri', false, db(waiting), G, { ...joined, clock: { w: 180000, b: 999999 } }, B, T0 + 1000);
t('qo‘shilish: A o‘rnini almashtirish', false, db(waiting), G, { ...joined, w: { uid: B }, b: { uid: C } }, B, T0 + 1000);
t('qo‘shilish: tc o‘zgartirish', false, db(waiting), G, { ...joined, tc: { ...tc, base: 9e9 } }, B, T0 + 1000);
// 3. O'chirish
t('kutilayotganni o‘chirish', true, db(waiting), G, null, A);
t('faol o‘yinni o‘chirish', false, db(active()), G, null, A);
t('begona o‘chiradi', false, db(waiting), G, null, C);
// 4. Yurishlar
const g0 = active();
const m1 = mv(g0, { moves: 'e2e4', turn: 'b', clock: { w: 182000, b: 180000 }, lastAt: T0 + 5000 });
t('oqning 1-yurishi', true, db(g0), G, m1, A, T0 + 5000);
t('qora oq o‘rniga yuradi', false, db(g0), G, m1, B, T0 + 5000);
t('ikki yurish birdan', false, db(g0), G, mv(m1, { moves: 'e2e4 e7e5' }), A, T0 + 5000);
t('navbat almashmagan', false, db(g0), G, mv(m1, { turn: 'w' }), A, T0 + 5000);
t('eski lastAt', false, db(g0), G, mv(m1, { lastAt: T0 - 60000 }), A, T0 + 5000);
t('raqib soatini o‘zgartirish', false, db(g0), G, mv(m1, { clock: { w: 182000, b: 1000 } }), A, T0 + 5000);
t('1-yurishda soatni oshirish', false, db(g0), G, mv(m1, { clock: { w: 500000, b: 180000 } }), A, T0 + 5000);
const g1 = mv(m1, {}); // qora yuradi, 10 s o'tdi
const m2 = mv(g1, { moves: 'e2e4 e7e5', turn: 'w', clock: { w: 182000, b: 180000 - 10000 + 2000 }, lastAt: T0 + 15000 });
t('qoraning yurishi', true, db(g1), G, m2, B, T0 + 15000);
t('qora o‘z soatini oshiradi', false, db(g1), G, mv(m2, { clock: { w: 182000, b: 180000 } }), B, T0 + 15000);
t('qora vaqti tugagach yuradi', false, db(g1), G, mv(m2, { clock: { w: 182000, b: 0 }, lastAt: T0 + 200000 }), B, T0 + 200000);
t('oq ikki marta ketma-ket', false, db(g1), G, mv(m2, { turn: 'b' }), A, T0 + 15000);
t('yurishlarni qayta yozish', false, db(g1), G, mv(m2, { moves: 'd2d4 e7e5' }), B, T0 + 15000);
// 5. Vaqt tugashi (qora navbatida, 5000 + 178000 ms o'tdi)
const over = (g, res) => mv(g, { status: 'over', result: res });
t('vaqt tugadi (haqiqiy)', true, db(g1), G, over(g1, { win: 'w', why: 'Vaqt tugadi', by: A }), A, T0 + 5000 + 180001);
t('vaqt tugadi (soxta, erta)', false, db(g1), G, over(g1, { win: 'w', why: 'Vaqt tugadi', by: A }), A, T0 + 60000);
t('vaqt da’vosi + soatni 0 qilish', false, db(g1), G, mv(over(g1, { win: 'w', why: 'Vaqt tugadi', by: A }), { clock: { w: 182000, b: 0 } }), A, T0 + 5000 + 180001);
t('natija by=boshqa', false, db(g1), G, over(g1, { win: 'w', why: 'Vaqt tugadi', by: B }), A, T0 + 5000 + 180001);
// 6. Taslim
t('oq taslim', true, db(g1), G, over(g1, { win: 'b', why: 'Ali taslim bo‘ldi', by: A }), A);
t('oq raqibni taslim qiladi', false, db(g1), G, over(g1, { win: 'w', why: 'Vali taslim bo‘ldi', by: A }), A);
// 7. Durang
t('oq durang taklif', true, db(g1), G, mv(g1, { draw: 'w' }), A);
t('oq qora nomidan taklif', false, db(g1), G, mv(g1, { draw: 'b' }), A);
const gd = mv(g1, { draw: 'w' });
t('qora qabul qiladi', true, db(gd), G, over(gd, { win: null, why: 'Kelishuv bo‘yicha durang', by: B }), B);
t('oq o‘z taklifini qabul qiladi', false, db(gd), G, over(gd, { win: null, why: 'Kelishuv bo‘yicha durang', by: A }), A);
t('taklifsiz durang', false, db(g1), G, over(g1, { win: null, why: 'Kelishuv bo‘yicha durang', by: B }), B);
// 8. Presence
t('oq o‘z presence', true, db(g1), G + '/pres/w', { on: true, at: T0 }, A);
t('oq qora presence', false, db(g1), G + '/pres/b', { on: false, at: T0 }, A);
// 9. Raqib chiqib ketdi
const gl = mv(g1, { pres: { b: { on: false, at: T0 } } });
t('tark etdi (60 s)', true, db(gl), G, over(gl, { win: 'w', why: 'Raqib o‘yinni tark etdi', by: A }), A, T0 + 60000);
t('tark etdi (10 s)', false, db(gl), G, over(gl, { win: 'w', why: 'Raqib o‘yinni tark etdi', by: A }), A, T0 + 10000);
t('tark etdi (raqib onlayn)', false, db(g1), G, over(g1, { win: 'w', why: 'Raqib o‘yinni tark etdi', by: A }), A, T0 + 60000);
// 10. Chat
t('chat o‘z rangi', true, db(g1), G + '/chat/c1', { c: 'w', k: 1, t: T0 }, A);
t('chat raqib nomidan', false, db(g1), G + '/chat/c1', { c: 'b', k: 1, t: T0 }, A);
t('chat noto‘g‘ri ibora', false, db(g1), G + '/chat/c1', { c: 'w', k: 99, t: T0 }, A);
// 11. Tugagan o'yinni qayta tiklash
const go = over(g1, { win: 'b', why: 'Ali taslim bo‘ldi', by: A });
t('tugaganini faollashtirish', false, db(go), G, mv(go, { status: 'active' }), A);
t('qayta o‘ynash taklifi', true, db(go), G + '/rematch', { by: 'w', gid: 'g2', st: 'offer' }, A);
t('natijani o‘zgartirish', false, db(go), G, mv(go, { result: { win: 'w', why: 'Shoh-mot', by: A } }), A);
// 12. Eski (turn maydonisiz) o'yin
const legacy = mv(g1, {}); delete legacy.turn;
t('eski o‘yin', true, db(legacy), G, mv(legacy, { moves: 'e2e4 e7e5' }), B);
// 13. Tomoshabin
t('tomoshabin yozadi', false, db(g1), G + '/pres/w', { on: true, at: T0 }, C);
// 14. Kunlik
const dtc = { base: 86400000, inc: 0, label: '1 kun', daily: true };
const gD = mv(g1, { tc: dtc, clock: { w: 86400000, b: 86400000 } });
t('kunlik yurish', true, db(gD), G, mv(gD, { moves: 'e2e4 e7e5', turn: 'w', clock: { w: 86400000, b: 86400000 }, lastAt: T0 + 3600000 }), B, T0 + 3600000);
t('kunlik: muddatdan keyin', false, db(gD), G, mv(gD, { moves: 'e2e4 e7e5', turn: 'w', clock: { w: 86400000, b: 86400000 }, lastAt: T0 + 90000000 }), B, T0 + 90000000);
// 15. Bekor qilish
t('1 yurishda bekor', true, db(g1), G, over(g1, { win: null, why: 'O‘yin bekor qilindi', abort: true, by: B }), B);
t('2 yurishdan keyin bekor', false, db(mv(m2, {})), G, over(m2, { win: null, why: 'O‘yin bekor qilindi', abort: true, by: A }), A);
// 16. Mot yurishi bilan natija
const pre = mv(g0, { moves: 'f2f3 e7e5 g2g4', turn: 'b', lastAt: T0 + 3000 });
t('mot yurishi + natija', true, db(pre), G, mv(pre, { moves: 'f2f3 e7e5 g2g4 d8h4', turn: 'w', clock: { w: 180000, b: 181000 }, lastAt: T0 + 4000, status: 'over', result: { win: 'b', why: 'Shoh-mot', by: B } }), B, T0 + 4000);
console.log(`RTDB qoidalari: ${ok} ta to‘g‘ri, ${bad} ta xato`);
if (bad) { console.log('FAIL rules'); process.exit(1); }
