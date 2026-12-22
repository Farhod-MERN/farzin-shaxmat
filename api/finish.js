// Onlayn o'yin tugagach reytingni hisoblaydigan server funksiyasi (Vercel).
// Muhit o'zgaruvchilari: FIREBASE_SERVICE_ACCOUNT (JSON), FIREBASE_DATABASE_URL
const { admin, app, caller, body, cat, fail, err, initError } = require('../lib/admin');
const { verdict, elo } = require('../lib/verdict');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST kerak' });
  if (!app()) return res.status(500).json({ error: 'config', why: initError() });
  try {
    const uid = await caller(req);
    const gid = String(body(req).gid || '');
    if (!/^[-\w]{5,40}$/.test(gid)) throw err(400, 'gid noto‘g‘ri');
    const g = (await admin.database().ref('games/' + gid).get()).val();
    if (!g || g.status !== 'over') throw err(400, 'o‘yin tugamagan');
    const me = g.w && g.w.uid === uid ? 'w' : g.b && g.b.uid === uid ? 'b' : null;
    if (!me) throw err(403, 'siz bu o‘yinda emassiz');

    const v = verdict(g);
    const fs = admin.firestore();
    const ct = cat(g.tc);
    const out = await fs.runTransaction(async tx => {
      const rr = fs.doc('rated/' + gid);
      const done = await tx.get(rr);
      if (done.exists) return done.data();
      const tr = g.t ? fs.doc('tournaments/' + g.t) : null;
      const tdoc = tr ? await tx.get(tr) : null;
      if (v.abort) { tx.set(rr, { at: admin.firestore.FieldValue.serverTimestamp(), w: 0, b: 0, abort: true }); return { w: 0, b: 0, abort: true }; }
      const wr = fs.doc('users/' + g.w.uid), br = fs.doc('users/' + g.b.uid);
      const [wu, bu] = await Promise.all([tx.get(wr), tx.get(br)]);
      if (!wu.exists || !bu.exists) throw new Error('profil topilmadi');
      const W = wu.data(), B = bu.data();
      const rw = (W.rt && W.rt[ct]) || W.rating || 1200, rb = (B.rt && B.rt[ct]) || B.rating || 1200;
      const ow = W.rating || 1200, ob = B.rating || 1200;
      const inv = v.invalid || null;
      const dw = inv ? 0 : elo(rw, rb, v.sw), db = inv ? 0 : elo(rb, rw, 1 - v.sw);
      const fld = s => (s === 1 ? 'w' : s === 0 ? 'l' : 'd');
      const ts = admin.firestore.FieldValue.serverTimestamp(), inc = admin.firestore.FieldValue.increment;
      const tc = (g.tc && g.tc.label) || '', why = (g.result && g.result.why) || '', moves = g.moves || '';
      if (!inv) {
        tx.update(wr, { rating: ow + elo(ow, ob, v.sw), [`rt.${ct}`]: rw + dw, [fld(v.sw)]: inc(1) });
        tx.update(br, { rating: ob + elo(ob, ow, 1 - v.sw), [`rt.${ct}`]: rb + db, [fld(1 - v.sw)]: inc(1) });
      }
      const sw = inv ? null : v.sw;
      tx.set(fs.doc(`users/${g.w.uid}/games/${gid}`), { at: ts, opp: g.b.nick || '', oppR: rb, color: 'w', res: sw == null ? 'x' : fld(sw), why, tc, cat: ct, moves, delta: dw });
      tx.set(fs.doc(`users/${g.b.uid}/games/${gid}`), { at: ts, opp: g.w.nick || '', oppR: rw, color: 'b', res: sw == null ? 'x' : fld(1 - sw), why, tc, cat: ct, moves, delta: db });
      // Turnir o'yini bo'lsa — juftlik natijasini yozamiz
      if (tdoc && tdoc.exists && !inv) {
        const T = tdoc.data(), pairs = (T.pairs || []).slice(), p = pairs[g.p];
        if (p && p.gid === gid && !p.res && p.w === g.w.uid && p.b === g.b.uid) {
          pairs[g.p] = { ...p, res: sw === 1 ? 'w' : sw === 0 ? 'b' : 'd' };
          tx.update(tr, { pairs, status: pairs.every(x => x.res) ? 'done' : T.status });
        }
      }
      const rec = { at: ts, w: dw, b: db, invalid: inv, cat: ct };
      tx.set(rr, rec);
      return rec;
    });
    res.json({ delta: out[me] || 0, invalid: out.invalid || null, cat: ct, abort: !!out.abort });
  } catch (e) { fail(res, e); }
};
