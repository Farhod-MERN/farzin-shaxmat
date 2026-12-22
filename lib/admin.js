// Firebase Admin — bitta joyda ishga tushiriladi
const admin = require('firebase-admin');
// Server kaliti (FIREBASE_SERVICE_ACCOUNT) turli ko'rinishda joylangan bo'lishi mumkin:
// oddiy JSON, qo'shtirnoq ichida, base64, yoki private_key ichidagi \n buzilgan — hammasini to'g'rilab o'qiymiz
function parseSA(raw) {
  const s = String(raw || '').replace(/^\uFEFF/, '').trim();
  const cands = [s];
  if (/^'[\s\S]*'$/.test(s) || /^"\{[\s\S]*\}"$/.test(s)) cands.push(s.slice(1, -1).trim());
  const fixNl = t => t.replace(/("private_key"\s*:\s*")([\s\S]*?)(")/, (m, a, k, b) => a + k.replace(/\r?\n/g, '\\n') + b);
  let o = null;
  for (const c of cands) {
    for (const f of [t => JSON.parse(t), t => JSON.parse(fixNl(t)), t => JSON.parse(Buffer.from(t, 'base64').toString('utf8'))]) {
      try { let x = f(c); if (typeof x === 'string') x = JSON.parse(x); if (x && typeof x === 'object') { o = x; break; } } catch (e) {}
    }
    if (o) break;
  }
  if (!o) throw new Error('FIREBASE_SERVICE_ACCOUNT o‘qilmadi: JSON fayl matni to‘liq joylanmagan');
  if (!o.private_key || !o.client_email || !o.project_id) throw new Error('FIREBASE_SERVICE_ACCOUNT ichida private_key, client_email yoki project_id yo‘q — boshqa fayl joylangan');
  o.private_key = String(o.private_key).replace(/\\n/g, '\n');
  return o;
}
let initErr = '';
function app() {
  if (admin.apps.length) return admin.app();
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT, url = (process.env.FIREBASE_DATABASE_URL || '').trim();
  if (!sa) { initErr = 'Vercel’da FIREBASE_SERVICE_ACCOUNT kiritilmagan'; return null; }
  try {
    const o = parseSA(sa);
    const opts = { credential: admin.credential.cert(o) };
    if (url) opts.databaseURL = url.replace(/\/$/, ''); // onlayn reyting uchun kerak; Telegram va moderatsiya usiz ham ishlaydi
    initErr = url ? '' : 'Vercel’da FIREBASE_DATABASE_URL kiritilmagan (onlayn reyting ishlamaydi)';
    const a = admin.initializeApp(opts);
    // Serverless muhitda Firestore'ga HTTP orqali ulanish barqarorroq; bo'sh (undefined) maydonlar xato bermasin
    try { admin.firestore().settings({ preferRest: true, ignoreUndefinedProperties: true }); } catch (e) {}
    return a;
  } catch (e) { initErr = e.message || String(e); console.error('firebase init', e); return null; }
}
const initError = () => initErr;
// Server holati: qaysi sozlama ishlayapti, qaysi biri yo'q (maxfiy qiymatlar ko'rsatilmaydi)
async function health() {
  const out = { firebase: '', firestore: '', auth: '', databaseURL: !!(process.env.FIREBASE_DATABASE_URL || '').trim(), project: '' };
  const a = app();
  out.firebase = a ? 'ok' : initErr;
  if (a) {
    try { out.project = a.options.credential && a.options.credential.projectId || ''; } catch (e) {}
    try { await admin.firestore().collection('tg').limit(1).get(); out.firestore = 'ok'; } catch (e) { out.firestore = String(e.message || e).slice(0, 200); }
    try { await admin.auth().createCustomToken('health-check'); out.auth = 'ok'; } catch (e) { out.auth = String(e.message || e).slice(0, 200); }
    if (!out.databaseURL) out.firebase = 'ok (FIREBASE_DATABASE_URL yo‘q — onlayn reyting ishlamaydi)';
  }
  return out;
}
async function caller(req) {
  const tok = String(req.headers.authorization || '').replace(/^Bearer /, '');
  const { uid } = await admin.auth().verifyIdToken(tok);
  return uid;
}
const body = req => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));
const cat = tc => (!tc ? 'blitz' : tc.daily ? 'daily' : tc.base < 180000 ? 'bullet' : tc.base < 600000 ? 'blitz' : 'rapid');
function fail(res, e) {
  console.error(e);
  const code = e.status || (e.code && String(e.code).startsWith('auth/') ? 401 : 500);
  res.status(code).json({ error: e.message || 'xato' });
}
const err = (status, message) => Object.assign(new Error(message), { status });
// Foydalanuvchiga bildirishnoma: brauzer (push) va Telegram (hisob bog'langan bo'lsa)
async function push(uid, title, text, link) {
  const fs = admin.firestore();
  let sent = 0;
  // FCM faqat to'liq https manzilni qabul qiladi
  const site = (process.env.SITE_URL || 'https://acechess.vercel.app').replace(/\/$/, '');
  const abs = /^https?:\/\//.test(link || '') ? link : site + (link || '/');
  try {
    const snap = await fs.collection(`users/${uid}/push`).get();
    const docs = snap.docs.filter(d => d.data().token);
    if (docs.length) {
      const r = await admin.messaging().sendEachForMulticast({
        tokens: docs.map(d => d.data().token),
        webpush: { notification: { title, body: text, icon: '/icons/icon-192.png', badge: '/icons/favicon-64.png' }, fcmOptions: { link: abs } },
        data: { title, body: text, link: abs },
      });
      sent += r.successCount;
      await Promise.all(r.responses.map((x, i) => (!x.success && /registration-token-not-registered|invalid-argument|invalid-registration/.test((x.error && x.error.code) || '')) ? docs[i].ref.delete() : null));
    }
  } catch (e) { console.error('push', e.message); }
  try {
    const { tgSend, TOKEN } = require('./tg');
    if (TOKEN()) {
      const t = await fs.doc('tgu/' + uid).get();
      if (t.exists && t.data().tg) { await tgSend(t.data().tg, `${title}\n${text}`, link); sent++; }
    }
  } catch (e) { console.error('tg push', e.message); }
  return sent;
}
const isAdmin = uid => (process.env.ADMIN_UIDS || '').split(',').map(s => s.trim()).filter(Boolean).includes(uid);
module.exports = { admin, app, caller, body, cat, fail, err, push, isAdmin, initError, health, parseSA };
