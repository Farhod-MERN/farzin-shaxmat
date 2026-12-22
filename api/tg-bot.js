// Telegram bot webhook: /start, hisobni bog'lash, /reyting, /masala, /help
const { admin, app } = require('../lib/admin');
const { tg, SITE, appButton } = require('../lib/tg');

// Firestore so'rovi vaqtincha o'tmasa — bir marta qayta urinamiz
async function retry(f) { try { return await f(); } catch (e) { await new Promise(r => setTimeout(r, 800)); return f(); } }
async function reply(chat, text, path, btn) {
  return tg('sendMessage', { chat_id: chat, text, reply_markup: path !== null ? appButton(btn || '♟ O‘ynash', path || '/') : undefined, link_preview_options: { is_disabled: true } });
}
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  if (!process.env.TG_WEBHOOK_SECRET || req.headers['x-telegram-bot-api-secret-token'] !== process.env.TG_WEBHOOK_SECRET) return res.status(401).end();
  const upd = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const msg = upd.message; if (!msg || !msg.text || !msg.chat || msg.chat.type !== 'private') return res.status(200).json({ ok: true });
  const chat = msg.chat.id, from = msg.from || {}, text = msg.text.trim();
  try {
    if (text.startsWith('/start link_')) {
      if (!app()) throw new Error('config');
      const fs = admin.firestore(), code = text.slice('/start link_'.length).trim();
      const d = await retry(() => fs.doc('tglink/' + code).get());
      if (!d.exists || d.data().exp < Date.now()) { await reply(chat, 'Havola eskirgan yoki noto‘g‘ri. Saytda Profil → “Telegram’ga bog‘lash”ni qayta bosing.', null); }
      else {
        const uid = d.data().uid, tgId = String(from.id);
        await retry(() => fs.doc('tg/' + tgId).set({ uid, at: Date.now() }));
        await retry(() => fs.doc('tgu/' + uid).set({ tg: tgId, name: [from.first_name, from.last_name].filter(Boolean).join(' ').slice(0, 60), username: from.username || '' }, { merge: true }));
        await d.ref.delete().catch(() => {});
        await reply(chat, '✅ Ace Chess hisobingiz Telegram’ga bog‘landi.\nEndi bu yerda o‘yinga takliflar, kunlik o‘yinda navbatingiz va kunlik masala haqida xabar olasiz. Telegram ichida ham shu hisob bilan o‘ynaysiz.', '/');
      }
    } else if (text.startsWith('/reyting')) {
      let lines = 'Reyting hali tayyor emas.';
      if (app()) {
        const s = await admin.firestore().collection('users').orderBy('rt.blitz', 'desc').limit(10).get();
        const rows = s.docs.map(d => d.data()).filter(x => !x.banned);
        if (rows.length) lines = '🏆 Blits reytingi — eng kuchli 10 o‘yinchi:\n' + rows.map((x, i) => `${i + 1}. ${x.nick} — ${x.rt.blitz}`).join('\n');
      }
      await reply(chat, lines, '/#reyting', 'Reyting jadvali');
    } else if (text.startsWith('/masala')) {
      await reply(chat, '🧩 Bugungi kunlik masala sizni kutmoqda. Seriyangizni uzmang!', '/#masalalar', 'Masalani ochish');
    } else if (text.startsWith('/help')) {
      await reply(chat, 'Ace Chess — o‘zbek tilidagi shaxmat.\n• “O‘ynash” tugmasi — Stockfish, yordamchi, masalalar, darslar va onlayn o‘yin.\n• /reyting — eng kuchli o‘yinchilar\n• /masala — kunlik masala\nSaytdagi hisobingizni bog‘lash: sayt → Profil → “Telegram’ga bog‘lash”.', '/');
    } else {
      await reply(chat, `Assalomu alaykum${from.first_name ? ', ' + from.first_name : ''}! ♟\nAce Chess — o‘zbek tilidagi shaxmat: Stockfish bilan o‘ynang, yordamchi bilan o‘rganing, masala yeching va do‘stlaringiz bilan onlayn bellashing.\nBoshlash uchun pastdagi tugmani bosing.`, '/');
    }
  } catch (e) {
    console.error(e);
    // Foydalanuvchi javobsiz qolmasin
    const why = String((e && e.message) || e).replace(/\s+/g, ' ').slice(0, 180);
    try { await tg('sendMessage', { chat_id: chat, text: '⚠️ Bajarib bo‘lmadi. Sabab: ' + why + '\nBirozdan keyin qayta urinib ko‘ring. Xato takrorlansa, shu xabarning rasmini yuboring.' }); } catch (x) {}
  }
  res.status(200).json({ ok: true });
};
