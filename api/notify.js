// Bildirishnoma: kunlik o'yinda raqib yurganda yoki o'yinga taklif kelganda
const { admin, app, caller, body, fail, err, push, initError } = require('../lib/admin');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST kerak' });
  if (!app()) return res.status(500).json({ error: 'config', why: initError() });
  try {
    const uid = await caller(req);
    const b = body(req), gid = String(b.gid || ''), kind = b.kind;
    if (!/^[-\w]{5,40}$/.test(gid)) throw err(400, 'gid noto‘g‘ri');
    const db = admin.database();
    if (kind === 'move') {
      const g = (await db.ref('games/' + gid).get()).val();
      if (!g || !g.tc || !g.tc.daily) throw err(400, 'kunlik o‘yin emas');
      const me = g.w && g.w.uid === uid ? 'w' : g.b && g.b.uid === uid ? 'b' : null;
      if (!me) throw err(403, 'siz bu o‘yinda emassiz');
      const n = g.moves ? g.moves.split(' ').length : 0, turn = n % 2 ? 'b' : 'w', op = me === 'w' ? 'b' : 'w';
      if (g.status === 'active' && turn !== op) throw err(400, 'navbat raqibda emas');
      const txt = g.status === 'over' ? `O‘yin tugadi: ${(g.result && g.result.why) || ''}` : `${g[me].nick} yurdi — navbat sizda.`;
      const sent = await push(g[op].uid, 'Ace Chess · kunlik o‘yin', txt, `/?g=${gid}`);
      return res.json({ sent });
    }
    if (kind === 'invite') {
      const to = String(b.to || '');
      const inv = (await db.ref(`inbox/${to}/${gid}`).get()).val();
      if (!inv || inv.from !== uid) throw err(403, 'taklif topilmadi');
      const sent = await push(to, 'Ace Chess · o‘yinga taklif', `${inv.nick} sizni ${inv.tc} o‘yiniga chaqirmoqda.`, '/#onlayn');
      return res.json({ sent });
    }
    throw err(400, 'noma’lum tur');
  } catch (e) { fail(res, e); }
};
