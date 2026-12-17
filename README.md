# Ace Chess — onlayn shaxmat sayti

Sayt: https://acechess.vercel.app/

## Imkoniyatlar

**O'ynash va o'rganish**
- Murabbiy (bot) bilan o'yin — 9 daraja; 1400 dan yuqorisi Stockfish 19 (aniq reyting kuchida), eng kuchlisi to'liq Stockfish 19
- Yordamchi rejim — Stockfish orqada hisoblaydi; "Ishora" tugmasi 3 bosqichda ochiladi (xavflar → qaysi figura → to'liq javob), xatodan keyin qaytadan urinish, o'yin oxirida hisobot
- O'yin tahlili (Stockfish), aniqlik foizi, debyut nomi, "Xatolarni o'zingiz tuzating"
- Masalalar: reytingli, kunlik masala, masala poygasi
- O'rganish: 4 bo'lim, 26 dars, 44 mashq (o'zbek tilida)
- Mashg'ulot: Xatolarim (1-3-7-21-60 kunlik takrorlash), Debyut trener (9 debyut), Endshpil trener (8 pozitsiya), Tahlil taxtasi (PGN/FEN), O'yinlar arxivi (PGN eksport)
- Oldindan yurish (premove)

**Onlayn**
- Google orqali kirish + nik, tasodifiy raqib, do'stni taklif qilish
- Bullet / Blits / Rapid / Kunlik — alohida reytinglar (reytingni server hisoblaydi)
- Kunlik o'yin (har yurishga 1 kun) va bildirishnomalar
- Do'stlar turniri (doiraviy tizim), jonli o'yinlarni tomosha qilish
- Do'stlar, tezkor chat iboralari, qayta o'ynash, bloklash va shikoyat
- Reyting jadvali, ochiq profillar

**Boshqa**
- 11 ta taxta va 9 ta figura dizayni, ovoz, koordinatalar
- O'zbek / rus / ingliz interfeysi (murabbiy izohlari va darslar hozircha o'zbekcha)
- Telefonga ilova sifatida o'rnatish (PWA), internetsiz ishlash

## Internetsiz nima ishlaydi

Murabbiy bilan o'yin, yordamchi, tahlil, masalalar, darslar va mashg'ulotlar — hammasi qurilmaning o'zida.
Onlayn o'yin, reyting jadvali, do'stlar va turnirlar uchun internet kerak.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| index.html, app.css, app.js | Sayt: dvigatel, murabbiy, yordamchi, tahlil, masalalar |
| online.js | Firebase: kirish, onlayn o'yin, do'stlar, turnir, reyting |
| learn.js, train.js | O'rganish va Mashg'ulot bo'limlari |
| i18n.js | Rus va ingliz tilidagi interfeys |
| api/finish.js, api/notify.js, api/tour.js, lib/ | Server funksiyalari (Vercel): reyting, bildirishnoma, turnir |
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

### 3. Firebase qoidalari (har yangilanishda)
1. Realtime Database → Rules → `database.rules.json` matnini qo'yib **Publish**.
2. Firestore Database → Rules → `firestore.rules` matnini qo'yib **Publish**.
3. Authentication → Settings → Authorized domains ro'yxatida `acechess.vercel.app` borligini tekshiring.

Shikoyatlarni Firebase console → Firestore → `reports` to'plamida ko'rasiz.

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
pip install playwright
python -m playwright install chromium
python tests/run_all.py
```

## Litsenziyalar

Stockfish 19 — GPL v3. Figuralar — lichess.org to'plamlari (pieces/LICENSE.txt). Masalalar — Lichess bazasi, CC0.
Vercel Hobby tarifi faqat notijorat foydalanish uchun.
