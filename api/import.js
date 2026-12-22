// chess.com va lichess'dan o'yinchining oxirgi o'yinlarini olish (brauzer CORS cheklovini chetlab o'tish uchun server orqali)
const { body, fail, err } = require('../lib/admin');
const UA = 'AceChess/1.0 (+https://acechess.vercel.app)';
const RES = (w, b) => (w === 'win' ? '1-0' : b === 'win' ? '0-1' : '1/2-1/2');

async function chesscom(user, fetchFn = fetch) {
  const a = await fetchFn(`https://api.chess.com/pub/player/${user.toLowerCase()}/games/archives`, { headers: { 'User-Agent': UA } });
  if (a.status === 404) throw err(404, 'chess.com’da bunday o‘yinchi topilmadi');
  if (!a.ok) throw err(502, 'chess.com javob bermadi (' + a.status + ')');
  const months = ((await a.json()).archives || []).slice(-3).reverse();
  let out = [];
  for (const url of months) {
    const r = await fetchFn(url, { headers: { 'User-Agent': UA } });
    if (!r.ok) continue;
    const games = ((await r.json()).games || []).slice().reverse();
    for (const g of games) {
      if (g.rules !== 'chess' || !g.pgn) continue;
      out.push({ id: g.url, pgn: g.pgn, white: g.white.username, black: g.black.username, wr: g.white.rating, br: g.black.rating,
        res: RES(g.white.result, g.black.result), at: (g.end_time || 0) * 1000, tc: g.time_class || '' });
    }
    if (out.length >= 20) break;
  }
  return out.slice(0, 20);
}
async function lichess(user, fetchFn = fetch) {
  const r = await fetchFn(`https://lichess.org/api/games/user/${encodeURIComponent(user)}?max=25&pgnInJson=true&clocks=false&evals=false&opening=false`,
    { headers: { Accept: 'application/x-ndjson', 'User-Agent': UA } });
  if (r.status === 404) throw err(404, 'lichess’da bunday o‘yinchi topilmadi');
  if (!r.ok) throw err(502, 'lichess javob bermadi (' + r.status + ')');
  const lines = (await r.text()).split('\n').filter(Boolean);
  const out = [];
  for (const l of lines) {
    let g; try { g = JSON.parse(l); } catch (e) { continue; }
    if (g.variant !== 'standard' || !g.pgn) continue;
    const pw = g.players.white || {}, pb = g.players.black || {};
    out.push({ id: 'https://lichess.org/' + g.id, pgn: g.pgn, white: (pw.user && pw.user.name) || (pw.aiLevel ? 'Stockfish ' + pw.aiLevel : '?'),
      black: (pb.user && pb.user.name) || (pb.aiLevel ? 'Stockfish ' + pb.aiLevel : '?'), wr: pw.rating, br: pb.rating,
      res: g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2', at: g.createdAt || 0, tc: g.speed || '' });
  }
  return out.slice(0, 20);
}
module.exports = async (req, res) => {
  try {
    const b = req.method === 'POST' ? body(req) : (req.query || {});
    const site = String(b.site || ''), user = String(b.user || '').trim();
    if (!/^[A-Za-z0-9_-]{2,40}$/.test(user)) throw err(400, 'nik noto‘g‘ri');
    let games;
    if (site === 'chesscom') games = await chesscom(user);
    else if (site === 'lichess') games = await lichess(user);
    else throw err(400, 'sayt noma’lum');
    res.setHeader('Cache-Control', 's-maxage=120');
    res.json({ games });
  } catch (e) { fail(res, e); }
};
module.exports.chesscom = chesscom; module.exports.lichess = lichess;
