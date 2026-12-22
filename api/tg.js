// Telegram: Mini App orqali kirish, hisobni bog'lash, bot ma'lumoti, bir martalik sozlash
const crypto = require('crypto');
const { admin, app, caller, body, fail, err, initError, health } = require('../lib/admin');
const { tg, verifyInitData, botUsername, SITE, TOKEN } = require('../lib/tg');

module.exports = async (req, res) => {
  const q = req.query || {}, b = req.method === 'POST' ? body(req) : {};
  const a = b.a || q.a;
  try {
    if (a === 'info') {
      res.setHeader('Cache-Control', 's-maxage=3600');
      return res.json({ bot: TOKEN() ? await botUsername().catch(() => '') : '' });
    }
    // Sozlamalarni tekshirish: https://acechess.vercel.app/api/tg?a=health
    if (a === 'health') {
      res.setHeader('Cache-Control', 'no-store');
      const out = { ...(await health()) };
      out.telegramToken = !!TOKEN(); out.bot = '';
      if (TOKEN()) {
        try { out.bot = await botUsername(); } catch (e) { out.bot = 'XATO: ' + e.message; }
        try { const w = await tg('getWebhookInfo'); out.webhook = w.url ? (w.url.endsWith('/api/tg-bot') ? 'ok' : w.url) : 'o‘rnatilmagan (setup havolasini oching)'; if (w.last_error_message) out.webhookError = w.last_error_message; } catch (e) { out.webhook = 'XATO: ' + e.message; }
      }
      out.webhookSecret = !!process.env.TG_WEBHOOK_SECRET; out.cronSecret = !!process.env.CRON_SECRET;
      out.admins = (process.env.ADMIN_UIDS || '').split(',').filter(x => x.trim()).length;
      return res.json(out);
    }
    if (a === 'setup') {
      const secret = process.env.TG_WEBHOOK_SECRET || '';
      if (!secret || q.key !== secret) throw err(403, 'kalit noto‘g‘ri');
      if (!TOKEN()) throw err(500, 'TELEGRAM_BOT_TOKEN yo‘q');
      const site = SITE();
      const out = {};
      out.webhook = await tg('setWebhook', { url: site + '/api/tg-bot', secret_token: secret, allowed_updates: ['message'], drop_pending_updates: true });
      out.commands = await tg('setMyCommands', { commands: [
        { command: 'start', description: 'Ace Chess’ni ochish' },
        { command: 'reyting', description: 'Eng kuchli o‘yinchilar' },
        { command: 'masala', description: 'Bugungi kunlik masala' },
        { command: 'help', description: 'Yordam' }] });
      out.menu = await tg('setChatMenuButton', { menu_button: { type: 'web_app', text: 'O‘ynash', web_app: { url: site + '/' } } });
      try { await tg('setMyDescription', { description: 'Ace Chess — o‘zbek tilidagi shaxmat: Stockfish bilan o‘ynash, yordamchi, masalalar, darslar va do‘stlar bilan onlayn o‘yin.' }); } catch (e) {}
      out.bot = await botUsername();
      return res.json({ ok: true, ...out });
    }
    if (!app()) return res.status(500).json({ error: 'config', why: initError() });
    const fs = admin.firestore();
    if (a === 'auth') {
      const v = verifyInitData(String(b.initData || ''));
      if (!v) throw err(401, 'Telegram ma’lumotlari tasdiqlanmadi');
      const tgId = String(v.user.id);
      const m = await fs.doc('tg/' + tgId).get();
      let uid = m.exists ? m.data().uid : 'tg_' + tgId;
      if (!m.exists) await fs.doc('tg/' + tgId).set({ uid, at: admin.firestore.FieldValue.serverTimestamp() });
      await fs.doc('tgu/' + uid).set({ tg: tgId, name: [v.user.first_name, v.user.last_name].filter(Boolean).join(' ').slice(0, 60), username: v.user.username || '' }, { merge: true });
      const token = await admin.auth().createCustomToken(uid, { tg: tgId });
      return res.json({ token, start: v.start_param, name: v.user.first_name || '', username: v.user.username || '', bot: await botUsername().catch(() => '') });
    }
    if (a === 'link') {
      const uid = await caller(req);
      if (!TOKEN()) throw err(500, 'Telegram bot hali sozlanmagan');
      const code = crypto.randomBytes(9).toString('base64url');
      await fs.doc('tglink/' + code).set({ uid, exp: Date.now() + 15 * 60000 });
      return res.json({ url: `https://t.me/${await botUsername()}?start=link_${code}` });
    }
    if (a === 'status') {
      const uid = await caller(req);
      const t = await fs.doc('tgu/' + uid).get();
      return res.json({ linked: t.exists && !!t.data().tg, username: t.exists ? t.data().username || '' : '' });
    }
    throw err(400, 'noma’lum amal');
  } catch (e) { fail(res, e); }
};
