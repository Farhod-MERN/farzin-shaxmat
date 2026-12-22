// Do'stlar turniri (doiraviy tizim): yaratish, qo'shilish, boshlash, o'yinni juftlikka bog'lash
const { admin, app, caller, body, fail, err, initError } = require('../lib/admin');

function roundRobin(ids) {
  const a = ids.slice(); if (a.length % 2) a.push(null);
  const n = a.length, pairs = [], cw = {};
  for (let r = 0; r < n - 1; r++) {
    for (let i = 0; i < n / 2; i++) {
      const x = a[i], y = a[n - 1 - i];
      if (!x || !y) continue;
      const wx = cw[x] || 0, wy = cw[y] || 0, xw = wx < wy || (wx === wy && (r + i) % 2 === 0);
      const w = xw ? x : y, bl = xw ? y : x; cw[w] = (cw[w] || 0) + 1;
      pairs.push({ r: r + 1, w, b: bl, gid: null, res: null });
    }
    a.splice(1, 0, a.pop());
  }
  return pairs;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST kerak' });
  if (!app()) return res.status(500).json({ error: 'config', why: initError() });
  try {
    const uid = await caller(req);
    const b = body(req), fs = admin.firestore(), ts = admin.firestore.FieldValue.serverTimestamp();
    const me = await fs.doc('users/' + uid).get();
    if (!me.exists) throw err(403, 'avval nik tanlang');
    const nick = me.data().nick;
    if (b.action === 'create') {
      const name = String(b.name || '').trim().slice(0, 40) || `${nick} turniri`;
      const tc = b.tc || {};
      const T = { name, owner: uid, ownerNick: nick, tc: { base: +tc.base || 300000, inc: +tc.inc || 0, label: String(tc.label || '5+0').slice(0, 10), daily: !!tc.daily },
        players: [{ uid, nick }], status: 'open', pairs: [], max: 12, created: ts };
      const ref = fs.collection('tournaments').doc();
      await ref.set(T); await fs.doc(`users/${uid}/tours/${ref.id}`).set({ name, at: ts });
      return res.json({ tid: ref.id });
    }
    const tid = String(b.tid || '').trim();
    if (!/^[\w-]{6,40}$/.test(tid)) throw err(400, 'turnir kodi noto‘g‘ri');
    const tr = fs.doc('tournaments/' + tid);
    if (b.action === 'join') {
      await fs.runTransaction(async tx => {
        const d = await tx.get(tr); if (!d.exists) throw err(404, 'bunday turnir yo‘q');
        const T = d.data();
        if (T.players.some(p => p.uid === uid)) return;
        if (T.status !== 'open') throw err(400, 'turnir allaqachon boshlangan');
        if (T.players.length >= (T.max || 12)) throw err(400, 'turnir to‘lgan');
        tx.update(tr, { players: T.players.concat([{ uid, nick }]) });
        tx.set(fs.doc(`users/${uid}/tours/${tid}`), { name: T.name, at: ts });
      });
      return res.json({ ok: true });
    }
    if (b.action === 'start') {
      await fs.runTransaction(async tx => {
        const d = await tx.get(tr); if (!d.exists) throw err(404, 'bunday turnir yo‘q');
        const T = d.data();
        if (T.owner !== uid) throw err(403, 'faqat tashkilotchi boshlaydi');
        if (T.status !== 'open') throw err(400, 'turnir allaqachon boshlangan');
        if (T.players.length < 2) throw err(400, 'kamida 2 o‘yinchi kerak');
        tx.update(tr, { status: 'run', pairs: roundRobin(T.players.map(p => p.uid)), started: ts });
      });
      return res.json({ ok: true });
    }
    if (b.action === 'setgid') {
      const p = +b.p, gid = String(b.gid || '');
      if (!/^[-\w]{5,40}$/.test(gid)) throw err(400, 'gid noto‘g‘ri');
      const g = (await admin.database().ref('games/' + gid).get()).val();
      await fs.runTransaction(async tx => {
        const d = await tx.get(tr); if (!d.exists) throw err(404, 'bunday turnir yo‘q');
        const T = d.data(), pairs = T.pairs.slice(), pr = pairs[p];
        if (T.status !== 'run' || !pr || pr.res) throw err(400, 'juftlik topilmadi');
        if (pr.w !== uid && pr.b !== uid) throw err(403, 'bu sizning o‘yiningiz emas');
        if (!g || g.t !== tid || g.p !== p) throw err(400, 'o‘yin bu juftlikka tegishli emas');
        const slot = pr.w === uid ? 'w' : 'b';
        if (!g[slot] || g[slot].uid !== uid) throw err(400, 'rang noto‘g‘ri');
        if (pr.gid && pr.gid !== gid) {
          const old = (await admin.database().ref('games/' + pr.gid).get()).val();
          if (old && !(old.status === 'over' && old.result && old.result.abort) && old.status !== 'waiting') throw err(400, 'bu juftlik o‘yini allaqachon bor');
        }
        pairs[p] = { ...pr, gid }; tx.update(tr, { pairs });
      });
      return res.json({ ok: true });
    }
    throw err(400, 'noma’lum amal');
  } catch (e) { fail(res, e); }
};
module.exports.roundRobin = roundRobin;
