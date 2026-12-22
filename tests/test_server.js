// Server funksiyalari: Telegram initData tekshiruvi, import tahlili, barcha /api modullari yuklanishi
const path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
let ok = 0, bad = 0;
const t = (name, cond) => { if (cond) ok++; else { bad++; console.log('FAIL ' + name); } };

// 1) Barcha /api fayllari xatosiz yuklanadi va funksiya qaytaradi
for (const f of require('fs').readdirSync(path.join(ROOT, 'api'))) {
  try { const m = require(path.join(ROOT, 'api', f)); t('load ' + f, typeof m === 'function'); }
  catch (e) { t('load ' + f + ': ' + e.message, false); }
}

// 2) Telegram Mini App initData tekshiruvi
const { verifyInitData, appButton } = require(path.join(ROOT, 'lib', 'tg.js'));
const TOKEN = '123456:TEST-token_abc';
function sign(fields, token = TOKEN) {
  const dcs = Object.keys(fields).filter(k => k !== 'hash' && k !== 'signature').sort().map(k => `${k}=${fields[k]}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  return crypto.createHmac('sha256', secret).update(dcs).digest('hex');
}
const now = Math.floor(Date.now() / 1000);
const user = JSON.stringify({ id: 777001, first_name: 'Ali', username: 'ali_tg' });
const base = { auth_date: String(now), query_id: 'AAE1', user, start_param: 'o_game1' };
const qs = o => new URLSearchParams(o).toString();
const good = qs({ ...base, hash: sign(base) });
const v = verifyInitData(good, TOKEN);
t('valid initData accepted', v && v.user.id === 777001 && v.start_param === 'o_game1');
// signature maydoni bo'lsa ham (yangi Telegram mijozlari) — hash undan tashqari hisoblanadi
const withSig = { ...base, signature: 'abcDEF_-sig' };
t('initData with signature accepted', !!verifyInitData(qs({ ...withSig, hash: sign(withSig) }), TOKEN));
t('tampered user rejected', !verifyInitData(good.replace('ali_tg', 'hacker'), TOKEN));
t('wrong token rejected', !verifyInitData(good, '999:OTHER'));
const old = { ...base, auth_date: String(now - 3 * 86400) };
t('expired initData rejected', !verifyInitData(qs({ ...old, hash: sign(old) }), TOKEN));
t('missing hash rejected', !verifyInitData(qs(base), TOKEN));
t('empty rejected', !verifyInitData('', TOKEN));
const noUser = { auth_date: String(now), query_id: 'x' };
t('no user rejected', !verifyInitData(qs({ ...noUser, hash: sign(noUser) }), TOKEN));
// Bo'lim havolasi ?s= ko'rinishida beriladi
t('web_app url uses ?s=', appButton('x', '/#masalalar').inline_keyboard[0][0].web_app.url.endsWith('/?s=masalalar'));

// 3) Import: chess.com va lichess javoblarini o'qish (soxta fetch bilan)
const imp = require(path.join(ROOT, 'api', 'import.js'));
const resp = (status, body, text) => ({ status, ok: status >= 200 && status < 300, json: async () => body, text: async () => text || JSON.stringify(body) });
(async () => {
  const cc = await imp.chesscom('Tester', async url => {
    if (url.endsWith('/games/archives')) return resp(200, { archives: ['https://api.chess.com/pub/player/tester/games/2026/11', 'https://api.chess.com/pub/player/tester/games/2026/12'] });
    if (url.endsWith('/2026/12')) return resp(200, { games: [
      { url: 'https://www.chess.com/game/live/1', pgn: '[White "Tester"]\n1. e4 e5 *', rules: 'chess', white: { username: 'Tester', rating: 1500, result: 'win' }, black: { username: 'Opp', rating: 1480, result: 'resigned' }, end_time: 1766000000, time_class: 'blitz' },
      { url: 'https://www.chess.com/game/live/2', pgn: 'x', rules: 'chess960', white: { username: 'A', result: 'win' }, black: { username: 'B', result: 'lose' }, end_time: 1766000100 }] });
    return resp(200, { games: [{ url: 'u3', pgn: '1. d4 d5 *', rules: 'chess', white: { username: 'Opp2', rating: 1400, result: 'agreed' }, black: { username: 'Tester', rating: 1510, result: 'agreed' }, end_time: 1765000000, time_class: 'rapid' }] });
  });
  t('chesscom parses standard games only', cc.length === 2 && cc[0].res === '1-0' && cc[1].res === '1/2-1/2' && cc[0].at === 1766000000000);
  let nf = null; try { await imp.chesscom('nobody', async () => resp(404, {})); } catch (e) { nf = e; }
  t('chesscom 404 -> clear error', nf && /topilmadi/.test(nf.message));
  const nd = [
    { id: 'abc', variant: 'standard', pgn: '1. e4 *', players: { white: { user: { name: 'Tester' }, rating: 1600 }, black: { aiLevel: 3 } }, winner: 'white', createdAt: 1766000000000, speed: 'blitz' },
    { id: 'def', variant: 'chess960', pgn: '1. e4 *', players: { white: {}, black: {} } },
    { id: 'ghi', variant: 'standard', pgn: '1. d4 *', players: { white: { user: { name: 'X' } }, black: { user: { name: 'Tester' } } }, createdAt: 1, speed: 'rapid' }].map(x => JSON.stringify(x)).join('\n');
  const li = await imp.lichess('Tester', async () => resp(200, null, nd));
  t('lichess parses ndjson', li.length === 2 && li[0].black === 'Stockfish 3' && li[1].res === '1/2-1/2' && li[0].id === 'https://lichess.org/abc');
  console.log(`Server testlari: ${ok} ta to‘g‘ri, ${bad} ta xato`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL exception ' + e.stack); process.exit(1); });
