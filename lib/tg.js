// Telegram Bot API yordamchilari
const crypto = require('crypto');
const TOKEN = () => process.env.TELEGRAM_BOT_TOKEN || '';
const SITE = () => (process.env.SITE_URL || 'https://acechess.vercel.app').replace(/\/$/, '');
async function tg(method, params) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN()}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params || {}),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error('telegram: ' + (j.description || r.status));
  return j.result;
}
// Mini App initData tekshiruvi (HMAC-SHA-256, kalit: HMAC("WebAppData", bot_token))
function verifyInitData(initData, token = TOKEN(), maxAgeSec = 86400, nowSec = Date.now() / 1000) {
  if (!initData || !token) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get('hash'); if (!hash || !/^[0-9a-f]{64}$/.test(hash)) return null;
  const secret = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  const build = excl => [...p.entries()].filter(([k]) => !excl.includes(k))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${k}=${v}`).join('\n');
  const ok = [['hash'], ['hash', 'signature']].some(ex => {
    const h = crypto.createHmac('sha256', secret).update(build(ex)).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(hash));
  });
  if (!ok) return null;
  const authDate = +p.get('auth_date');
  if (!authDate || nowSec - authDate > maxAgeSec) return null;
  let user = null; try { user = JSON.parse(p.get('user') || 'null'); } catch (e) {}
  if (!user || !user.id) return null;
  return { user, start_param: p.get('start_param') || '' };
}
let botName = null;
async function botUsername() {
  if (process.env.TELEGRAM_BOT_USERNAME) return process.env.TELEGRAM_BOT_USERNAME.replace(/^@/, '');
  if (botName) return botName;
  if (!TOKEN()) return '';
  const me = await tg('getMe'); botName = me.username; return botName;
}
// Telegram ilova manziliga o'z parametrlarini # bilan qo'shadi, shuning uchun bo'lim nomini ?s= orqali beramiz
const appUrl = path => SITE() + String(path || '/').replace(/^\/?#([\w-]+)$/, '/?s=$1');
const appButton = (text, path) => ({ inline_keyboard: [[{ text, web_app: { url: appUrl(path) } }]] });
async function tgSend(chatId, text, path, btn = '♟ Ace Chess’ni ochish') {
  return tg('sendMessage', { chat_id: chatId, text, reply_markup: appButton(btn, path), link_preview_options: { is_disabled: true } });
}
module.exports = { tg, verifyInitData, botUsername, SITE, tgSend, appButton, TOKEN };
