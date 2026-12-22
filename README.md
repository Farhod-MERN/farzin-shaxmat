# Ace Chess — onlayn shaxmat sayti

Sayt: https://acechess.vercel.app/

## Imkoniyatlar

**O'ynash va o'rganish**
- Murabbiy (bot) bilan o'yin — 9 daraja; 1400 dan yuqorisi Stockfish 19 (aniq reyting kuchida), eng kuchlisi to'liq Stockfish 19
- Yordamchi rejim — Stockfish orqada hisoblaydi; "Ishora" tugmasi 3 bosqichda ochiladi (xavflar → qaysi figura → to'liq javob), xatodan keyin qaytadan urinish, o'yin oxirida hisobot
- O'yin tahlili (Stockfish), aniqlik foizi, debyut nomi, "Xatolarni o'zingiz tuzating"
- Masalalar: reytingli, kunlik masala, masala poygasi, **mavzular** (vilka, bog'lash, mot… — zaif mavzular avtomatik aniqlanadi)
- O'rganish: 4 bo'lim, 26 dars, 44 mashq (o'zbek tilida)
- Mashg'ulot: Xatolarim (1-3-7-21-60 kunlik takrorlash), Debyut trener (9 debyut), Endshpil trener (8 pozitsiya), Tahlil taxtasi (PGN/FEN),
  **Import** (chess.com va lichess o'yinlarini yuklab, tez tahlil qilish), O'yinlar arxivi (PGN eksport)
- **O'sishim** sahifasi: aniqlik grafigi, masala va onlayn reyting tarixi, debyutlardagi natijalar, xatolar qaysi bosqichda, mavzular bo'yicha natija, tavsiyalar
- **Chess960** (murabbiy bilan o'yinda), natijani rasm qilib ulashish
- Oldindan yurish (premove), sichqonchaning o'ng tugmasi bilan strelka/doira chizish, figuralarning silliq harakati

**Onlayn**
- Google yoki **Telegram** orqali kirish + nik, tasodifiy raqib, do'stni taklif qilish
- **Telegram Mini App + bot**: sayt Telegram ichida ochiladi, takliflar va eslatmalar Telegram'ga keladi
- Mahalliy ma'lumotlar (arxiv, xatolarim, darslar, sozlamalar) hisobga **bulutda saqlanadi** — boshqa qurilmada ham chiqadi
- Kunlik masala eslatmasi (har kuni bir marta)
- O'yin xavfsizligi: har o'yinchi faqat o'z yurishi va soatini yozadi, vaqt va natija server vaqti bilan tekshiriladi
- Moderatsiya sahifasi (shikoyatlar, bloklash, reytingni tiklash) va sayt xatolarini avtomatik yig'ish
- Bullet / Blits / Rapid / Kunlik — alohida reytinglar (reytingni server hisoblaydi)
- Kunlik o'yin (har yurishga 1 kun) va bildirishnomalar
- Do'stlar turniri (doiraviy tizim), jonli o'yinlarni tomosha qilish
- Do'stlar, tezkor chat iboralari, qayta o'ynash, bloklash va shikoyat
- Reyting jadvali, ochiq profillar

**Boshqa**
- 11 ta taxta va 9 ta figura dizayni, ovoz, koordinatalar
- O'zbek (lotin va **kirill**) / rus / ingliz interfeysi (rus va inglizchada murabbiy izohlari va darslar hozircha o'zbekcha)
- Telefonga ilova sifatida o'rnatish (PWA), internetsiz ishlash

## Internetsiz nima ishlaydi

Murabbiy bilan o'yin, yordamchi, tahlil, masalalar, darslar va mashg'ulotlar — hammasi qurilmaning o'zida.
Stockfish (1,8 MB) sahifa ochilgach bo'sh vaqtda yuklanadi va keshda qoladi; sayt yangilanganda qayta yuklanmaydi.
Onlayn o'yin, reyting jadvali, do'stlar va turnirlar uchun internet kerak.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| index.html, app.css, app.js | Sayt: dvigatel, murabbiy, yordamchi, tahlil, masalalar |
| online.js | Firebase: kirish, onlayn o'yin, do'stlar, turnir, reyting |
| learn.js, train.js, grow.js | O'rganish, Mashg'ulot (import bilan) va O'sishim bo'limlari |
| tg.js | Telegram Mini App ichida ishlash |
| i18n.js | Rus, ingliz va o'zbek kirill interfeysi |
| api/finish.js, notify.js, tour.js | Server: reyting, bildirishnoma, turnir |
| api/admin.js, log.js | Moderatsiya va sayt xatolarini yig'ish |
| api/import.js | chess.com / lichess o'yinlarini olish |
| api/tg.js, tg-bot.js, cron-daily.js | Telegram kirish va bot, kunlik eslatma |
| lib/ | Server uchun umumiy kod |
| tools/build_rules.py | `database.rules.json` ni yaratadi (o'zgartirish kerak bo'lsa) |
| sw.js, manifest.webmanifest, icons/, favicon.ico | Ilova (PWA), bildirishnomalar, logotiplar |
| pieces/ | Figura to'plamlari (litsenziyalar: pieces/LICENSE.txt) |
| stockfish-19-lite-single.js / .wasm | Stockfish 19 (GPL) |
| puzzles.json | Lichess masalalari (CC0) |
| firebase-config.js | Sizning Firebase sozlamalaringiz (GitHub'ga yuklanadi, maxfiy emas) |
| database.rules.json, firestore.rules | Firebase xavfsizlik qoidalari |
| tests/, .github/workflows/tests.yml | Avtomatik testlar (har push'da GitHub'da ishlaydi) |

## Bir martalik sozlash

### 1. Server kaliti (reyting, turnir, bildirishnoma uchun)
1. Firebase console → ⚙ Project settings → **Service accounts** → **Generate new private key**. JSON fayl yuklanadi.
   Bu fayl maxfiy: uni loyiha papkasiga qo'ymang va GitHub'ga yuklamang.
2. Vercel → loyiha → **Settings → Environment Variables**:
   - `FIREBASE_SERVICE_ACCOUNT` — JSON faylning butun matni;
   - `FIREBASE_DATABASE_URL` — `firebase-config.js` dagi `databaseURL` qiymati.
3. Vercel → **Deployments** → oxirgi deploy → **Redeploy**.

### 2. Bildirishnomalar kaliti (ixtiyoriy)
1. Firebase console → ⚙ Project settings → **Cloud Messaging** → **Web Push certificates** → **Generate key pair**.
2. Chiqqan kalitni `firebase-config.js` ichiga qo'shing:
   ```js
   vapidKey: "BEx....uzun-kalit....",
   ```
3. iPhone'da bildirishnoma faqat sayt ilova sifatida o'rnatilganda ishlaydi (iOS 16.4+).

### 3. Administrator, eslatma va Telegram (Vercel → Settings → Environment Variables)
| Nomi | Qiymati |
|---|---|
| `ADMIN_UIDS` | Sizning Hisob ID'ingiz (Profil sahifasining pastida yozilgan). Bir nechta bo'lsa — vergul bilan |
| `CRON_SECRET` | Istalgan uzun tasodifiy so'z (kunlik eslatma uchun) |
| `TELEGRAM_BOT_TOKEN` | @BotFather bergan token |
| `TG_WEBHOOK_SECRET` | Istalgan uzun tasodifiy so'z (faqat lotin harf va raqam) |
| `TELEGRAM_BOT_USERNAME` | (ixtiyoriy) bot nomi, masalan `AceChessUzBot` |

Telegram bot: @BotFather → `/newbot` → token oling. Keyin **Bot Settings → Configure Mini App → Enable Mini App** → manzil `https://acechess.vercel.app`.
O'zgaruvchilarni qo'shib Redeploy qilgach, brauzerda bir marta oching:
`https://acechess.vercel.app/api/tg?a=setup&key=TG_WEBHOOK_SECRET_QIYMATI` — javobda `"ok":true` chiqsa, bot tayyor.

### 4. Firebase qoidalari (har yangilanishda)
1. Realtime Database → Rules → `database.rules.json` matnini qo'yib **Publish**.
2. Firestore Database → Rules → `firestore.rules` matnini qo'yib **Publish**.
3. Authentication → Settings → Authorized domains ro'yxatida `acechess.vercel.app` borligini tekshiring.

Shikoyatlar va sayt xatolari: Profil → **Moderatsiya** (faqat `ADMIN_UIDS` dagilar ko'radi).

Eslatma: onlayn o'yin qoidalari (database.rules.json) avtomatik testlarda maxsus simulyatorda 52 holat bo'yicha tekshirilgan.
Qoidalarni joylagandan keyin ikki qurilmada bitta sinov o'yinini o'ynab ko'ring.

## O'zgarishlarni yuklash

```
cd C:\Users\KRDFB04\Desktop\farzin-shaxmat
git add .
git commit -m "Yangilanish"
git push
```

Vercel 1–2 daqiqada saytni o'zi yangilaydi. GitHub → **Actions** bo'limida testlar natijasi ko'rinadi.

## Testlarni kompyuterda ishga tushirish (ixtiyoriy)

```
npm install
pip install playwright chess
python -m playwright install chromium
python tests/run_all.py
```

## Litsenziyalar

Stockfish 19 — GPL v3. Figuralar — lichess.org to'plamlari (pieces/LICENSE.txt). Masalalar — Lichess bazasi, CC0.
Vercel Hobby tarifi faqat notijorat foydalanish uchun.
