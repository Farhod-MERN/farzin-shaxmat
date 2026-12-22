// Moderatsiya: shikoyatlar, xatolar, o'yinchini bloklash (faqat ADMIN_UIDS ro'yxatidagilar uchun)
const { admin, app, caller, body, fail, err, isAdmin, initError } = require('../lib/admin');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST kerak' });
  if (!app()) return res.status(500).json({ error: 'config', why: initError() });
  try {
    const uid = await caller(req);
    const b = body(req), fs = admin.firestore();
    if (b.action === 'whoami') return res.json({ admin: isAdmin(uid), uid });
    if (!isAdmin(uid)) throw err(403, 'ruxsat yo‘q');
    const userInfo = async id => {
      const d = await fs.doc('users/' + id).get();
      const x = d.exists ? d.data() : {};
      return { uid: id, nick: x.nick || '?', rating: x.rating || 1200, rt: x.rt || {}, banned: !!x.banned, w: x.w || 0, l: x.l || 0, d: x.d || 0 };
    };
    if (b.action === 'reports') {
      const s = await fs.collection('reports').orderBy('at', 'desc').limit(200).get();
      const by = {};
      for (const d of s.docs) {
        const r = d.data(); const k = r.target || '?';
        const g = by[k] || (by[k] = { target: k, nick: r.nick || '?', n: 0, reasons: {}, gids: [], last: 0, from: [] });
        g.n++; g.reasons[r.reason] = (g.reasons[r.reason] || 0) + 1;
        if (r.gid && g.gids.length < 5 && !g.gids.includes(r.gid)) g.gids.push(r.gid);
        if (!g.from.includes(r.from)) g.from.push(r.from);
        g.last = Math.max(g.last, r.at && r.at.toMillis ? r.at.toMillis() : 0);
      }
      const list = Object.values(by).sort((a, c) => c.from.length - a.from.length || c.last - a.last).slice(0, 50);
      await Promise.all(list.map(async g => { g.user = await userInfo(g.target); g.from = g.from.length; }));
      return res.json({ list });
    }
    if (b.action === 'errors') {
      const s = await fs.collection('errors').orderBy('last', 'desc').limit(50).get();
      return res.json({ list: s.docs.map(d => { const x = d.data(); return { id: d.id, msg: x.msg, stack: x.stack, url: x.url, ver: x.ver, ua: x.ua, count: x.count || 1, last: x.last && x.last.toMillis ? x.last.toMillis() : 0 }; }) });
    }
    if (b.action === 'user') {
      const nick = String(b.nick || '').trim().toLowerCase();
      const n = await fs.doc('nicks/' + nick).get();
      if (!n.exists) throw err(404, 'bunday nik yo‘q');
      const id = n.data().uid, u = await userInfo(id);
      const gs = await fs.collection(`users/${id}/games`).orderBy('at', 'desc').limit(20).get();
      u.games = gs.docs.map(d => { const x = d.data(); return { id: d.id, opp: x.opp, res: x.res, why: x.why, tc: x.tc, delta: x.delta, n: (x.moves || '').split(' ').filter(Boolean).length }; });
      return res.json({ user: u });
    }
    const target = String(b.uid || '');
    if (!target) throw err(400, 'uid kerak');
    if (b.action === 'ban') {
      const on = !!b.on;
      await fs.doc('users/' + target).set({ banned: on }, { merge: true });
      try { await admin.auth().updateUser(target, { disabled: on }); if (on) await admin.auth().revokeRefreshTokens(target); } catch (e) { console.error(e.message); }
      return res.json({ ok: true });
    }
    if (b.action === 'reset') {
      await fs.doc('users/' + target).update({ rating: 1200, rt: admin.firestore.FieldValue.delete() });
      return res.json({ ok: true });
    }
    if (b.action === 'dismiss') {
      const s = await fs.collection('reports').where('target', '==', target).limit(400).get();
      const batch = fs.batch(); s.docs.forEach(d => batch.delete(d.ref)); await batch.commit();
      return res.json({ ok: true, n: s.size });
    }
    throw err(400, 'noma’lum amal');
  } catch (e) { fail(res, e); }
};
