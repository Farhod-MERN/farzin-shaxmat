// Saytdagi JavaScript xatolarini yig'ish (moderatsiya sahifasida ko'rinadi)
const crypto = require('crypto');
const { admin, app, body } = require('../lib/admin');
const hits = new Map();
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  if (!app()) return res.status(204).end();
  try {
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
    const now = Date.now(), h = hits.get(ip) || { n: 0, t: now };
    if (now - h.t > 60000) { h.n = 0; h.t = now; }
    if (++h.n > 30) return res.status(429).end();
    hits.set(ip, h);
    const b = body(req);
    const msg = String(b.msg || '').slice(0, 300), stack = String(b.stack || '').slice(0, 2000);
    if (!msg) return res.status(400).end();
    const key = crypto.createHash('sha1').update(msg + '|' + (stack.split('\n')[1] || '')).digest('hex').slice(0, 24);
    await admin.firestore().doc('errors/' + key).set({
      msg, stack, url: String(b.url || '').slice(0, 200), ver: String(b.ver || '').slice(0, 30),
      ua: String(req.headers['user-agent'] || '').slice(0, 160),
      count: admin.firestore.FieldValue.increment(1), last: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    res.status(204).end();
  } catch (e) { console.error(e); res.status(204).end(); }
};
