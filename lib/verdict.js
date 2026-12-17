// O'yin natijasini yurishlarni qayta o'ynab tekshiradi. Natija: { sw: 1|0|0.5 (oqlar uchun) } yoki { invalid: sabab }
const { Chess } = require('chess.js');

function verdict(g) {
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

  if (win === null) {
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
    if (!g.clock || !(Number(g.clock[loser]) <= 0) || toMove !== loser) return { invalid: 'vaqt tugamagan' };
    return { sw };
  }
  if (/tark etdi/.test(why)) {
    const p = g.pres && g.pres[loser];
    if (res.by !== uidOf(win) || !p || p.on !== false) return { invalid: 'raqib chiqib ketmagan' };
    return { sw };
  }
  return { invalid: 'tanilmagan sabab' };
}

function elo(ra, rb, sa, k = 32) {
  const ea = 1 / (1 + 10 ** ((rb - ra) / 400));
  return Math.round(k * (sa - ea));
}

module.exports = { verdict, elo };
