# Farzin — onlayn shaxmat sayti

Kompyuterga qarshi o'yin (murabbiy + Stockfish), o'yin tahlili, masalalar va onlayn o'yin (Firebase).

## Fayllar

| Fayl | Nima uchun |
|---|---|
| `index.html` | Butun sayt: taxta, o'yin, tahlil, masalalar |
| `online.js` | Onlayn o'yin: Google orqali kirish, nik, raqib qidirish, jonli o'yin |
| `firebase-config.js` | **Siz to'ldirasiz** — Firebase loyihangiz sozlamalari |
| `database.rules.json` | Realtime Database xavfsizlik qoidalari (Firebase'ga qo'yiladi) |
| `firestore.rules` | Firestore xavfsizlik qoidalari (Firebase'ga qo'yiladi) |
| `stockfish.js` | Shaxmat dvigateli (GPL, `STOCKFISH-LICENSE.txt`) |
| `puzzles.json` | 3960 ta masala (Lichess bazasi, CC0) |
| `vercel.json` | Vercel sozlamalari (kesh, Google oynasi uchun sarlavha) |

## 1-qadam. Firebase loyihasini ochish

1. https://console.firebase.google.com → **Add project** → nom: `farzin-shaxmat` → Google Analytics shart emas → **Create**.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**, qo'llab-quvvatlash emailini tanlang → **Save**.
3. **Build → Realtime Database → Create database** → joylashuv: `europe-west1` → **Start in locked mode**.
   Keyin **Rules** yorlig'ini oching, ichidagini o'chirib, `database.rules.json` faylidagi matnni qo'ying → **Publish**.
4. **Build → Firestore Database → Create database** → joylashuv: Yevropa (masalan `eur3`) → **production mode**.
   **Rules** yorlig'iga `firestore.rules` faylidagi matnni qo'ying → **Publish**.
5. **Project settings (⚙️) → General → Your apps → Web (`</>`)** → ilova nomi: `farzin` → **Register app**.
   Chiqqan `firebaseConfig` qiymatlarini `firebase-config.js` fayliga ko'chiring.
   `databaseURL` ko'rinmasa, uni Realtime Database sahifasining tepasidagi manzildan oling (`https://...firebasedatabase.app`).

## 2-qadam. GitHub'ga yuklash

GitHub'da yangi bo'sh repozitoriy oching: **New repository** → nom `farzin-shaxmat` → README qo'shmang → **Create**.
Keyin buyruqlar qatorida (cmd) loyiha papkasida:

```
cd C:\Users\SIZNING_ISMINGIZ\Desktop\farzin-shaxmat
git init
git add .
git commit -m "Farzin shaxmat: birinchi versiya"
git branch -M main
git remote add origin https://github.com/GITHUB_NIKINGIZ/farzin-shaxmat.git
git push -u origin main
```

## 3-qadam. Vercel'ga joylash

1. https://vercel.com → **Add New → Project** → GitHub'dagi `farzin-shaxmat` → **Import**.
2. **Framework Preset: Other**, qolgan sozlamalarga tegmang → **Deploy**.
3. Sayt manzilini nusxalang (masalan `farzin-shaxmat.vercel.app`).
4. Firebase Console → **Authentication → Settings → Authorized domains → Add domain** → shu manzilni qo'shing.
   Buni qilmasangiz, Google orqali kirishda "unauthorized domain" xatosi chiqadi.

## Keyingi o'zgarishlarni yuklash

```
cd C:\Users\SIZNING_ISMINGIZ\Desktop\farzin-shaxmat
git add .
git commit -m "O'zgarish tavsifi"
git push
```
Vercel har bir `push`dan keyin saytni avtomatik yangilaydi.

## Ma'lumotlar qayerda saqlanadi

- **Firebase Authentication** — Google hisobi orqali kirganlarning emaili (Console → Authentication → Users).
- **Firestore** `users/{uid}` — nik, reyting, g'alaba/durang/mag'lubiyat soni; `users/{uid}/games` — o'ynalgan o'yinlar; `nicks/` — band qilingan niklar.
- **Realtime Database** `games/` — jonli o'yinlar (yurishlar, soat); `lobby/` — raqib kutayotganlar.

## Hozirgi cheklovlar

- Reytingni o'yinchining brauzeri hisoblaydi. Juda kuchli himoya uchun buni server (Cloud Functions) qilishi kerak — bu Firebase'ning pullik Blaze tarifini talab qiladi.
- O'yinchi sahifani yopsa, o'yin to'xtamaydi: uning soati tugaguncha ketadi. Sahifani qayta ochsa, o'yinga qaytadi.
- Vercel'ning bepul Hobby tarifi faqat shaxsiy, notijorat foydalanish uchun. Saytdan daromad olinsa, Pro tarifi kerak bo'ladi.
