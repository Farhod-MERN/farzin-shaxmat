// O'yin natijasini yurishlarni qayta o'ynab tekshiradi. Natija: { sw: 1|0|0.5 (oqlar uchun) } yoki { invalid: sabab }
const { Chess } = require('chess.js');

function verdict(g, now = Date.now()) {
  const modern = !!g.turn; // yangi o'yinlarda navbat maydoni bor — vaqt server soati bo'yicha tekshiriladi
  const res = g.result || {};
  if (res.abort) return { abort: true };
  const moves = (g.moves || '').split(' ').filter(Boolean);
  if (moves.length < 2) return { abort: true };
  const ch = new Chess();
  for (const u of moves) {
    try { ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); }
    catch (e) { return { invalid: 'noqonuniy yurish: ' + u }; }
  }
  const why = String(res.why || ''), win = res.win == null ? null : res.win;
  const uidOf = c => (g[c] && g[c].uid) || null;
  const toMove = ch.turn();

  const timeUp = c => {
    if (!modern) return !!g.clock && Number(g.clock[c]) <= 0;
    return !!g.clock && typeof g.lastAt === 'number' && now - g.lastAt >= Number(g.clock[c]) - 2000;
  };
  const goneLong = c => { const p = g.pres && g.pres[c]; return !!p && p.on === false && (!modern || now - (p.at || now) >= 45000); };
  const colorOf = uid => (g.w && g.w.uid === uid ? 'w' : g.b && g.b.uid === uid ? 'b' : null);
  if (win === null) {
    if (/^Vaqt tugadi/.test(why) && !timeUp(toMove)) return { invalid: 'vaqt tugamagan' };
    if (/uzilib/.test(why)) { const bc = colorOf(res.by); if (!bc || !goneLong(bc === 'w' ? 'b' : 'w')) return { invalid: 'raqib uzilmagan' }; }
    if (/^Kelishuv/.test(why) && modern) { const bc = colorOf(res.by); if (!bc || !g.draw || g.draw === bc) return { invalid: 'durang taklifi yo‘q' }; }
    if (/pat/.test(why) && !ch.isStalemate()) return { invalid: 'pat emas' };
    if (/50 yurish/.test(why) && !ch.isDrawByFiftyMoves()) return { invalid: '50 yurish qoidasi bajarilmagan' };
    if (/takrorlandi/.test(why) && !ch.isThreefoldRepetition()) return { invalid: 'takrorlanish yo‘q' };
    if (/yetarli emas/.test(why) && !/Vaqt/.test(why) && !ch.isInsufficientMaterial()) return { invalid: 'dona yetarli' };
    return { sw: 0.5 };
  }
  if (win !== 'w' && win !== 'b') return { invalid: 'noma’lum natija' };
  const loser = win === 'w' ? 'b' : 'w';
  const sw = win === 'w' ? 1 : 0;
  if (why === 'Shoh-mot') {
    if (!ch.isCheckmate() || toMove !== loser) return { invalid: 'mot emas' };
    return { sw };
  }
  if (/taslim/.test(why)) {
    if (res.by !== uidOf(loser)) return { invalid: 'taslimni yutgan tomon yozgan' };
    return { sw };
  }
  if (/^Vaqt tugadi/.test(why)) {
    if (toMove !== loser || !timeUp(loser)) return { invalid: 'vaqt tugamagan' };
    return { sw };
  }
  if (/tark etdi/.test(why)) {
    if (res.by !== uidOf(win) || !goneLong(loser)) return { invalid: 'raqib chiqib ketmagan' };
    return { sw };
  }
  return { invalid: 'tanilmagan sabab' };
}

function elo(ra, rb, sa, k = 32) {
  const ea = 1 / (1 + 10 ** ((rb - ra) / 400));
  return Math.round(k * (sa - ea));
}

module.exports = { verdict, elo };
