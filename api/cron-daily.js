// Har kuni bir marta (Vercel Cron): kunlik masala eslatmasi
const { admin, app, push, initError } = require('../lib/admin');
module.exports = async (req, res) => {
  // Faqat Vercel Cron chaqira oladi (CRON_SECRET o'rnatilgan bo'lishi shart)
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end();
  if (!app()) return res.status(500).json({ error: 'config', why: initError() });
  try {
    const fs = admin.firestore();
    const s = await fs.collection('users').where('remind', '==', true).limit(1000).get();
    let sent = 0;
    const docs = s.docs;
    for (let i = 0; i < docs.length; i += 20) {
      const part = await Promise.all(docs.slice(i, i + 20).map(d => {
        const x = d.data();
        const text = 'Bugungi kunlik masala tayyor!' + (x.dstreak ? ` Seriyangiz: ${x.dstreak} kun 🔥` : '');
        return push(d.id, 'Ace Chess', text, '/#masalalar').catch(() => 0);
      }));
      sent += part.reduce((a, b) => a + (b ? 1 : 0), 0);
    }
    res.json({ users: docs.length, sent });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
};
