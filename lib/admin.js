// Firebase Admin — bitta joyda ishga tushiriladi
const admin = require('firebase-admin');
function app() {
  if (admin.apps.length) return admin.app();
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT, url = process.env.FIREBASE_DATABASE_URL;
  if (!sa || !url) return null;
  return admin.initializeApp({ credential: admin.credential.cert(JSON.parse(sa)), databaseURL: url });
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
module.exports = { admin, app, caller, body, cat, fail, err, push, isAdmin };
