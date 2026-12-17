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
// Foydalanuvchining barcha qurilmalariga bildirishnoma yuborish
async function push(uid, title, text, link) {
  const fs = admin.firestore();
  const snap = await fs.collection(`users/${uid}/push`).get();
  const docs = snap.docs.filter(d => d.data().token);
  if (!docs.length) return 0;
  const r = await admin.messaging().sendEachForMulticast({
    tokens: docs.map(d => d.data().token),
    webpush: { notification: { title, body: text, icon: '/icons/icon-192.png', badge: '/icons/favicon-64.png' }, fcmOptions: { link } },
    data: { title, body: text, link },
  });
  await Promise.all(r.responses.map((x, i) => (!x.success && /registration-token-not-registered|invalid-argument|invalid-registration/.test((x.error && x.error.code) || '')) ? docs[i].ref.delete() : null));
  return r.successCount;
}
module.exports = { admin, app, caller, body, cat, fail, err, push };
