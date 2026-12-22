// Ace Chess — «O'rganish» bo'limi: o'zbek tilidagi interaktiv darslar
(() => {
  const FZ = window.FZ;
  const { G, $ } = FZ;
  const idx = s => 'abcdefgh'.indexOf(s[0]) + (8 - +s[1]) * 8;
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  /* ---------------- Darslar ----------------
     type: info  — faqat matn
           stars — figura bilan yulduzchalarni yig'ish (shohsiz, faqat qoidaga mos yurishlar)
           move  — topshiriq: sol (oq/qora navbat bilan) yoki goal: mate | check | castle | any
           demo  — yurishlarni izoh bilan ko'rsatish */
  const MODULES = [
    { t: 'Asoslar', d: 'Taxta, figuralar va asosiy qoidalar', lessons: [
      { id: 'board', t: 'Shaxmat taxtasi', d: 'Katakchalar, qatorlar va boshlang‘ich holat', txt: [
        'Shaxmat taxtasi 8×8 = 64 ta katakdan iborat. Kataklar navbat bilan och va to‘q rangda.',
        'Gorizontal qatorlar 1 dan 8 gacha raqamlanadi, vertikal ustunlar esa a dan h gacha harflar bilan belgilanadi. Har bir katakning nomi bor: masalan, «e4» — e ustuni va 4-qator kesishgan katak.',
        'Taxta shunday qo‘yiladi: har bir o‘yinchining o‘ng pastki burchagida och rangli katak turadi. Farzin o‘z rangidagi katakka qo‘yiladi: oq farzin — och katakda (d1), qora farzin — to‘q katakda (d8).',
        'Oqlar har doim birinchi yuradi. Keyin o‘yinchilar navbat bilan bittadan yurish qiladi.'],
        ex: [{ type: 'info', fen: START, tip: 'Bu — boshlang‘ich holat. Pastda oqlar, tepada qoralar. Tayyor bo‘lsangiz, «Tushundim» tugmasini bosing.' }] },
      { id: 'rook', t: 'Ruh', d: 'To‘g‘ri chiziq bo‘ylab yuradi', txt: [
        'Ruh to‘g‘ri chiziq bo‘ylab — yuqoriga, pastga, chapga yoki o‘ngga — istalgancha katak yuradi.',
        'Ruh boshqa figuralar ustidan sakray olmaydi. Yo‘lida raqib figurasi tursa, uni urib olishi mumkin.',
        'Ruhning qiymati — taxminan 5 ta piyodaga teng.'],
        ex: [
          { type: 'stars', fen: '8/8/8/8/8/8/8/R7 w - - 0 1', stars: ['a8', 'h8', 'h1'], tip: 'Ruh bilan barcha yulduzchalarni yig‘ing.' },
          { type: 'stars', fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', stars: ['d8', 'h8', 'h2', 'b2'], tip: 'Endi kamroq yurishda yig‘ishga harakat qiling.' }] },
      { id: 'bishop', t: 'Fil', d: 'Diagonal bo‘ylab yuradi', txt: [
        'Fil faqat diagonal (qiya chiziq) bo‘ylab istalgancha katak yuradi.',
        'Shuning uchun fil butun o‘yin davomida bir xil rangdagi kataklarda qoladi: oq katakli fil hech qachon qora katakka o‘ta olmaydi.',
        'Filning qiymati — taxminan 3 ta piyoda.'],
        ex: [
          { type: 'stars', fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', stars: ['h6', 'f8', 'a3'], tip: 'Fil bilan yulduzchalarni yig‘ing.' },
          { type: 'stars', fen: '8/8/8/8/8/8/8/5B2 w - - 0 1', stars: ['a6', 'c8', 'h3'], tip: 'Diagonallarni ko‘ring — fil oq kataklardan chiqmaydi.' }] },
      { id: 'queen', t: 'Farzin', d: 'Eng kuchli figura', txt: [
        'Farzin ruh va filning kuchini birlashtiradi: to‘g‘ri chiziq bo‘ylab ham, diagonal bo‘ylab ham istalgancha yuradi.',
        'Farzin — eng kuchli figura, qiymati taxminan 9 ta piyoda. Uni behuda yo‘qotmang!'],
        ex: [{ type: 'stars', fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', stars: ['d8', 'h4', 'a4', 'e8'], tip: 'Farzin bilan barcha yulduzchalarni yig‘ing.' }] },
      { id: 'knight', t: 'Ot', d: '«G» harfi shaklida sakraydi', txt: [
        'Ot «G» harfi shaklida yuradi: bir tomonga 2 katak, keyin yon tomonga 1 katak.',
        'Ot — boshqa figuralar ustidan sakray oladigan yagona figura.',
        'Har yurishda ot katak rangini almashtiradi: oqdan qoraga, qoradan oqqa. Qiymati — taxminan 3 ta piyoda.'],
        ex: [
          { type: 'stars', fen: '8/8/8/8/8/8/8/1N6 w - - 0 1', stars: ['c3', 'd5', 'f6'], tip: 'Ot bilan yulduzchalarni yig‘ing.' },
          { type: 'stars', fen: '8/8/8/8/8/8/8/6N1 w - - 0 1', stars: ['f3', 'g5', 'e6', 'c5'], tip: 'Har yurishdan oldin otning qayerga sakrashini o‘ylang.' }] },
      { id: 'pawn', t: 'Piyoda', d: 'Oldinga yuradi, qiyshiq uradi', txt: [
        'Piyoda faqat oldinga, bir katak yuradi. Birinchi yurishida esa ikki katak yurishi mumkin.',
        'Piyoda boshqacha uradi: oldinga emas, diagonal bo‘ylab bir katak.',
        'Piyoda oxirgi qatorga yetsa, istalgan figuraga (ko‘pincha farzinga) aylanadi. Buni «piyodani aylantirish» deyiladi.'],
        ex: [
          { type: 'stars', fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', stars: ['e4', 'e6', 'e8'], tip: 'Piyodani oxirgi qatorgacha olib boring. Birinchi yurishda 2 katak yurish mumkin.' },
          { type: 'move', fen: '4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1', sol: ['e4d5'], tip: 'Piyoda bilan qora otni urib oling.' },
          { type: 'move', fen: '6k1/1P6/8/8/8/8/8/4K3 w - - 0 1', sol: ['b7b8q'], tip: 'Piyodani farzinga aylantiring.' }] },
      { id: 'king', t: 'Shoh', d: 'Eng muhim figura', txt: [
        'Shoh istalgan tomonga faqat bir katak yuradi.',
        'Shoh — eng muhim figura: uni yo‘qotib bo‘lmaydi. Shuning uchun shoh hech qachon hujum ostidagi katakka yura olmaydi.',
        'O‘yinning maqsadi — raqib shohiga mot qilish.'],
        ex: [{ type: 'stars', fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', stars: ['d2', 'c3', 'd4', 'e4'], tip: 'Shoh bilan yulduzchalarni yig‘ing — bir yurishda faqat bir katak.' }] },
      { id: 'check', t: 'Shoh berish', d: 'Shohga hujum va undan qutulish', txt: [
        'Shohga hujum qilinsa, bu «shoh» deyiladi. Shoh berilgan o‘yinchi darhol shohini himoya qilishi shart.',
        'Shohdan qutulishning uch yo‘li bor: 1) shohni xavfsiz katakka yurish; 2) hujum qilayotgan figurani urib olish; 3) orasiga boshqa figurani qo‘yish.'],
        ex: [
          { type: 'move', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', goal: 'check', tip: 'Ruh bilan qora shohga shoh bering.' },
          { type: 'move', fen: '7k/8/8/8/8/8/4r3/3QK3 w - - 0 1', goal: 'any', tip: 'Sizga shoh berildi! Qutuling. Eng yaxshisi — hujum qilayotgan ruhni urib olish.' }] },
      { id: 'mate', t: 'Mot', d: 'O‘yinning maqsadi', txt: [
        'Mot — bu shohga shoh berilgan va undan qutulishning hech qanday yo‘li yo‘q holat. Mot qilgan o‘yinchi g‘alaba qozonadi.',
        'Eng keng tarqalgan mot — «oxirgi qatorda mot»: shoh o‘z piyodalari orqasida qamalib qoladi.'],
        ex: [
          { type: 'move', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', goal: 'mate', tip: 'Bir yurishda mot qiling.' },
          { type: 'move', fen: '7k/8/6K1/8/8/8/Q7/8 w - - 0 1', goal: 'mate', tip: 'Farzin bilan bir yurishda mot qiling.' }] },
      { id: 'stalemate', t: 'Pat', d: 'Durang tuzog‘i', txt: [
        'Pat — yurish navbati kelgan o‘yinchining shohiga shoh berilmagan, lekin qonuniy yurishi umuman yo‘q holat. Pat — durang.',
        'Ustun tomon ehtiyot bo‘lishi kerak: g‘alabaga yaqin turib pat qilib qo‘yish — eng achinarli xatolardan biri.'],
        ex: [{ type: 'move', fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', goal: 'mate', tip: 'Mot qiling, lekin pat qilib qo‘ymang! Masalan, Qg6 — pat bo‘ladi.' }] },
      { id: 'castle', t: 'Rokirovka', d: 'Shohni xavfsiz joyga olish', txt: [
        'Rokirovka — shoh va ruh birga yuradigan maxsus yurish: shoh ruh tomonga 2 katak yuradi, ruh esa shohning ustidan o‘tib, uning yoniga turadi.',
        'Shartlari: shoh va ruh hali yurmagan bo‘lishi; ular orasida figura bo‘lmasligi; shohga shoh berilmagan bo‘lishi; shoh o‘tadigan va tushadigan kataklar hujum ostida bo‘lmasligi.',
        'Rokirovka qilish uchun shohni ikki katak yon tomonga yuring.'],
        ex: [
          { type: 'move', fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', goal: 'castleK', tip: 'Qisqa rokirovka qiling (shoh tomonga): shohni g1 ga yuring.' },
          { type: 'move', fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', goal: 'castleQ', tip: 'Endi uzun rokirovka qiling (farzin tomonga): shohni c1 ga yuring.' }] },
      { id: 'enpassant', t: 'O‘tib ketayotganda urish', d: 'Piyodaning maxsus urishi', txt: [
        'Agar raqib piyodasi birinchi yurishida ikki katak yurib, sizning piyodangiz yoniga kelib to‘xtasa, siz uni xuddi bir katak yurgandek urib olishingiz mumkin.',
        'Bu imkoniyat faqat shu zahoti, keyingi yurishda bo‘ladi. Fransuzcha nomi — «en passant».'],
        ex: [{ type: 'move', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', sol: ['e5d6'], tip: 'Qora piyoda hozirgina d7 dan d5 ga yurdi. Uni o‘tib ketayotganda urib oling: e5 piyodasini d6 ga yuring.' }] },
    ] },
    { t: 'Taktika', d: 'Figura yutishning asosiy usullari', lessons: [
      { id: 'value', t: 'Figuralar qiymati', d: 'Qaysi almashinuv foydali', txt: [
        'Taxminiy qiymatlar: piyoda — 1, ot — 3, fil — 3, ruh — 5, farzin — 9. Shoh bebaho.',
        'Himoyasiz qolgan figurani urib oling — bu eng oddiy foyda. Va o‘z figuralaringizni himoyasiz qoldirmang!'],
        ex: [
          { type: 'move', fen: '4k3/8/8/8/3q4/8/8/3RK3 w - - 0 1', sol: ['d1d4'], tip: 'Qora farzin himoyasiz qoldi. Uni urib oling.' },
          { type: 'move', fen: '4k3/8/8/8/8/2n5/1B6/4K3 w - - 0 1', sol: ['b2c3'], tip: 'Qora ot himoyasiz turibdi. Uni fil bilan urib oling.' }] },
      { id: 'fork', t: 'Vilka', d: 'Bir yurishda ikki hujum', txt: [
        'Vilka — bitta figura bir vaqtning o‘zida ikki (yoki undan ko‘p) raqib figurasiga hujum qilishi.',
        'Raqib faqat bittasini qutqara oladi, ikkinchisini esa siz yutasiz. Ayniqsa ot bilan qilinadigan vilkalar xavfli.'],
        ex: [
          { type: 'move', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', sol: ['b5c7'], tip: 'Ot bilan shoh va ruhga bir vaqtda hujum qiling.' },
          { type: 'move', fen: '4k3/8/8/2n1b3/8/3P4/8/4K3 w - - 0 1', sol: ['d3d4'], tip: 'Piyoda bilan ham vilka qilish mumkin! Ot va filga birdan hujum qiling.' }] },
      { id: 'pin', t: 'Bog‘lash', d: 'Figurani joyiga mixlash', txt: [
        'Bog‘lash — raqib figurasiga hujum qilinganda, uning orqasida qimmatroq figura (masalan, shoh) turgani uchun u qocha olmaydigan holat.',
        'Shoh orqasidagi bog‘langan figura umuman yura olmaydi — bu qoidaga zid bo‘ladi.'],
        ex: [{ type: 'move', fen: '4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1', sol: ['f1b5'], tip: 'Fil bilan qora otni shohga bog‘lang.' }] },
      { id: 'skewer', t: 'Shampur', d: 'Teskari bog‘lash', txt: [
        'Shampur bog‘lashga o‘xshaydi, faqat teskarisi: oldinda qimmatroq figura turadi. U qochganda, orqasidagi figura urib olinadi.'],
        ex: [{ type: 'move', fen: 'K7/8/8/8/2k4q/8/8/R7 w - - 0 1', sol: ['a1a4'], tip: 'Qora shoh va farzin bitta qatorda turibdi. Ruh bilan shoh bering — shoh qochgach, orqadagi farzinni olasiz.' }] },
      { id: 'backrank', t: 'Oxirgi qatorda mot', d: 'Qamalgan shoh', txt: [
        'Rokirovkadan keyin shoh oldidagi piyodalar uni himoya qiladi, lekin ba’zan qamoqqa ham aylantiradi.',
        'Agar raqib shohi oxirgi qatorda piyodalari orqasida qamalgan bo‘lsa, ruh yoki farzin bilan o‘sha qatorga shoh bering — bu mot bo‘lishi mumkin.'],
        ex: [
          { type: 'move', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', goal: 'mate', tip: 'Ruh bilan bir yurishda mot qiling.' },
          { type: 'move', fen: '2r3k1/5ppp/8/8/8/8/5PPP/2R1R1K1 w - - 0 1', goal: 'mate', tip: 'Qiyinroq: qora ruh c8 ni qo‘riqlaydi. Qaysi ruh bilan mot qilish mumkin?' }] },
    ] },
    { t: 'Mot usullari', d: 'G‘alabani yakunlashni o‘rganing', lessons: [
      { id: 'scholar', t: 'Bolalar moti', d: '4 yurishli tuzoq va undan himoya', txt: [
        'Bolalar moti — boshlovchilar ko‘p tushadigan tuzoq: oq farzin va fil f7 katagiga hujum qiladi. f7 ni faqat qora shoh himoya qiladi.',
        'Himoya: f7 ga hujum qilinganda farzinni e7 ga qo‘yish yoki g6 bilan farzinni haydash kerak.'],
        ex: [
          { type: 'demo', fen: START, moves: ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7'],
            notes: ['Oqlar markazni egallaydi.', 'Qoralar ham markazga javob beradi.', 'Oq fil f7 katagiga qaraydi.', 'Qoralar otni chiqaradi.', 'Oq farzin ham f7 ga hujum qiladi! Endi ikki figura hujumda.', 'Xato! Qoralar e5 ni himoya qildi, lekin f7 ni unutdi.', 'Farzin f7 ni oladi — MOT! Shoh qochib qutula olmaydi.'] },
          { type: 'move', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', goal: 'mate', tip: 'Endi o‘zingiz bolalar motini qiling.' }] },
      { id: 'queenmate', t: 'Farzin bilan mot', d: 'Shoh va farzin qarshi shoh', txt: [
        'Farzin va shoh bilan har doim mot qilish mumkin. Usul: farzin bilan raqib shohini taxta chetiga siqib boring, keyin o‘z shohingizni yaqinlashtiring.',
        'Ehtiyot bo‘ling: shohga yurish qoldirmasdan, lekin shoh bermasdan siqib qo‘ysangiz — pat bo‘ladi.'],
        ex: [
          { type: 'move', fen: 'k7/8/1K6/8/8/8/7Q/8 w - - 0 1', goal: 'mate', tip: 'Bir yurishda mot qiling.' },
          { type: 'move', fen: '6k1/8/6K1/8/8/8/8/1Q6 w - - 0 1', goal: 'mate', tip: 'Yana bir mot: farzin qayerga yursin?' }] },
      { id: 'tworooks', t: 'Ikki ruh bilan mot', d: '«Zinapoya» usuli', txt: [
        'Ikki ruh bir-biriga yordam berib, shohni qatorma-qator taxta chetiga suradi: biri shoh beradi, ikkinchisi qochish yo‘lini to‘sadi.',
        'Bu usulni «zinapoya» deyishadi.'],
        ex: [
          { type: 'move', fen: '6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1', goal: 'mate', tip: 'a7 ruhi 7-qatorni to‘sib turibdi. Ikkinchi ruh bilan mot qiling.' },
          { type: 'move', fen: '1R4K1/8/8/k7/8/8/8/7R w - - 0 1', goal: 'mate', tip: 'b8 ruhi b ustunini to‘sib turibdi. Ikkinchi ruh bilan mot qiling.' }] },
    ] },
    { t: 'Debyutlar', d: 'O‘yinni to‘g‘ri boshlash', lessons: [
      { id: 'principles', t: 'Debyut tamoyillari', d: 'Uchta oltin qoida', txt: [
        '1) Markazni egallang: e4, d4, e5, d5 kataklari eng muhim.',
        '2) Figuralarni tezroq o‘yinga chiqaring: avval otlar va fillar. Bir figurani ikki marta yurmang.',
        '3) Shohni rokirovka bilan xavfsiz joyga oling. Farzinni juda erta chiqarmang — u ta’qibga uchraydi.'],
        ex: [{ type: 'move', fen: START, goal: 'center', tip: 'Birinchi yurish: piyoda bilan markazni egallang (e4 yoki d4).' }] },
      { id: 'italian', t: 'Italyan partiyasi', d: '1.e4 e5 2.Nf3 Nc6 3.Bc4', txt: [
        'Eng qadimiy va mashhur debyutlardan biri. Oq fil c4 ga chiqib, qoralarning zaif f7 katagiga qaraydi.',
        'Ikkala tomon tez rivojlanadi va rokirovka qiladi.'],
        ex: [
          { type: 'demo', fen: START, moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'],
            notes: ['Oqlar markazni egallaydi.', 'Qoralar ham markazga piyoda qo‘yadi.', 'Ot chiqib, e5 piyodasiga hujum qiladi.', 'Qoralar otni chiqarib, e5 ni himoya qiladi.', 'Italyan fili: f7 katagiga qaraydi.', 'Qoralar ham filini faol joyga chiqaradi. Bu — «Giuoco Piano» (tinch o‘yin).'] },
          { type: 'move', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: ['f1c4'], tip: 'Italyan partiyasidagi oqlarning 3-yurishini qiling.' }] },
      { id: 'spanish', t: 'Ispan partiyasi', d: '1.e4 e5 2.Nf3 Nc6 3.Bb5', txt: [
        'Ispan partiyasi (Ruy Lopes) — grossmeysterlarning eng sevimli debyutlaridan biri.',
        'Oq fil b5 ga chiqib, e5 piyodasini himoya qilayotgan otga bosim o‘tkazadi.'],
        ex: [
          { type: 'demo', fen: START, moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'a7a6'],
            notes: ['Markaz uchun kurash boshlanadi.', 'Qoralar javob beradi.', 'Ot e5 ga hujum qiladi.', 'Ot e5 ni himoya qiladi.', 'Ispan fili: himoyachi otga bosim.', 'Eng mashhur javob: qoralar filni so‘roq qiladi.'] },
          { type: 'move', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: ['f1b5'], tip: 'Endi Ispan partiyasining 3-yurishini qiling.' }] },
      { id: 'sicilian', t: 'Sitsiliya himoyasi', d: '1.e4 c5', txt: [
        'Qoralarning 1.e4 ga eng mashhur javobi. Qoralar markazga yon tomondan, c piyodasi bilan kurashadi.',
        'O‘yin keskin va murakkab bo‘ladi — g‘alaba qozonishni xohlaydigan o‘yinchilar tanlovi.'],
        ex: [{ type: 'demo', fen: START, moves: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3'],
          notes: ['Oqlar markazni egallaydi.', 'Sitsiliya himoyasi!', 'Ot rivojlanadi.', 'Qoralar e5 ni nazorat qiladi.', 'Oqlar markazni ochadi.', 'Qoralar markaz piyodasini almashtiradi.', 'Ot markazga qaytadi.', 'Qoralar ot bilan e4 ga hujum qiladi.', 'Oqlar e4 ni himoya qiladi. Bu — Sitsiliya himoyasining asosiy holati.'] }] },
      { id: 'french', t: 'Fransuz himoyasi', d: '1.e4 e6 2.d4 d5', txt: [
        'Ishonchli va mustahkam himoya. Qoralar avval e6, keyin d5 bilan markazga zarba beradi.',
        'Qoralarning oq katakli fili ko‘pincha piyodalar orqasida qamalib qoladi — bu himoyaning asosiy muammosi.'],
        ex: [
          { type: 'demo', fen: START, moves: ['e2e4', 'e7e6', 'd2d4', 'd7d5'], notes: ['Oqlar markazni egallaydi.', 'Fransuz himoyasi: kamtarona, lekin mustahkam.', 'Oqlar ikkala markaz piyodasini qo‘yadi.', 'Qoralar markazga zarba beradi.'] },
          { type: 'move', fen: 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', sol: ['d2d4'], tip: 'Fransuz himoyasida oqlarning eng kuchli 2-yurishi qaysi?' }] },
      { id: 'qgambit', t: 'Farzin gambiti', d: '1.d4 d5 2.c4', txt: [
        'Oqlar c4 piyodasini «qurbon» qilib, qoralarni markazdan chalg‘itishga harakat qiladi.',
        'Aslida bu haqiqiy qurbon emas: qoralar piyodani olsa ham, oqlar uni odatda qaytarib oladi.'],
        ex: [
          { type: 'demo', fen: START, moves: ['d2d4', 'd7d5', 'c2c4', 'e7e6', 'b1c3', 'g8f6'], notes: ['Farzin piyodasi bilan boshlash.', 'Qoralar ham markazni egallaydi.', 'Farzin gambiti! c4 piyodasi d5 ga bosim o‘tkazadi.', 'Qoralar d5 ni mustahkamlaydi (rad etilgan gambit).', 'Ot d5 ga bosimni oshiradi.', 'Qoralar ham rivojlanadi.'] },
          { type: 'move', fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', sol: ['c2c4'], tip: 'Farzin gambitining 2-yurishini qiling.' }] },
    ] },
  ];
  const ALL = MODULES.flatMap((m, mi) => m.lessons.map(l => ({ ...l, mi })));

  /* ---------------- Holat ---------------- */
  let prog = {}; try { prog = JSON.parse(localStorage.getItem('ace-learn') || '{}'); } catch (e) {}
  const saveProg = () => { try { localStorage.setItem('ace-learn', JSON.stringify(prog)); } catch (e) {} };
  const L = { view: 'list', les: null, ei: 0, state: 'idle', stars: new Set(), moves: 0, step: 0, timer: null, arrow: null, ok: false, wrong: 0 };

  function open() {
    clearTimeout(L.timer);
    FZ.setPhase('learn');
    L.view = 'list'; L.les = null; L.arrow = null;
    G.st = FZ.fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'); G.last = null; G.sel = -1; G.hint = null; G.me = 'w'; G.flip = false; G.over = null;
    const done = ALL.filter(l => prog[l.id]).length;
    FZ.say(done ? `Davom etamiz! ${ALL.length} ta darsdan ${done} tasi tugallangan.` : 'Xush kelibsiz! Bu yerda shaxmatni noldan o‘rganasiz: figuralar qanday yuradi, asosiy qoidalar, taktika va debyutlar. Birinchi darsdan boshlang.');
    FZ.render();
  }
  function startLesson(id, ei) {
    try { scrollTo(0, 0); } catch (e) {}
    L.les = ALL.find(l => l.id === id); L.view = 'lesson'; L.ei = ei || 0;
    startEx();
  }
  const EX = () => L.les.ex[L.ei];
  function startEx() {
    clearTimeout(L.timer);
    const e = EX(); L.ok = false; L.step = 0; L.moves = 0; L.arrow = null; L.wrong = 0;
    G.st = FZ.parseFen(e.fen); G.last = null; G.sel = -1; G.hint = null; G.me = 'w'; G.flip = false; G.over = null;
    L.stars = new Set((e.stars || []).map(idx));
    L.state = e.type === 'info' || e.type === 'demo' ? 'show' : 'play';
    G.legal = legalNow();
    FZ.say(e.type === 'demo' ? 'Ko‘rgazma: «Keyingi yurish» tugmasini bosib, yurishlarni birma-bir kuzating.' : e.tip, '');
    FZ.render();
  }
  function legalNow() {
    const e = EX(); if (!e || L.state !== 'play') return [];
    if (e.type === 'stars') return FZ.gen(G.st);
    return FZ.legal(G.st);
  }

  /* ---------------- Yurishni tekshirish ---------------- */
  function move(m) {
    if (L.state !== 'play') return;
    const e = EX();
    if (e.type === 'stars') {
      G.st = FZ.make(G.st, m); G.st.t = 'w'; G.st.ep = -1; G.last = m; L.moves++; FZ.snd(false);
      if (L.stars.delete(m.t)) FZ.snd(true);
      if (!L.stars.size) return success(`Barakalla! ${L.moves} ta yurishda yig‘dingiz.`);
      G.legal = legalNow(); FZ.render(); return;
    }
    const n = FZ.make(G.st, m), u = FZ.uciOf(m);
    const mate = FZ.inCheck(n) && !FZ.legal(n).length;
    const stale = !FZ.inCheck(n) && !FZ.legal(n).length;
    let ok = false, msg = '';
    if (e.sol) ok = u === e.sol[L.step] || (mate && e.goal !== 'check');
    if (e.goal === 'mate') ok = mate;
    if (e.goal === 'check') ok = FZ.inCheck(n) && (!e.sol || ok);
    if (e.goal === 'any') ok = true;
    if (e.goal === 'castleK') ok = m.cs === 'K';
    if (e.goal === 'castleQ') ok = m.cs === 'Q';
    if (e.goal === 'center') ok = ['e2e4', 'd2d4'].includes(u);
    if (!ok) {
      L.wrong++;
      msg = stale ? 'Bu pat bo‘ldi — durang! Raqib shohiga yurish qolmadi, lekin shoh ham berilmadi. Boshqa yurish toping.'
        : e.goal === 'mate' && FZ.inCheck(n) ? 'Shoh berildi, lekin bu mot emas — shoh qochib qutuladi. Yana urinib ko‘ring.'
        : e.goal === 'castleK' || e.goal === 'castleQ' ? 'Bu rokirovka emas. Shohni ikki katak yon tomonga yuring.'
        : 'Bu to‘g‘ri javob emas. Yana bir bor o‘ylab ko‘ring.';
      G.st = n; G.last = m; FZ.snd(false); L.state = 'wrong'; FZ.say(msg, 'bad'); FZ.render();
      const back = G.st;
      L.timer = setTimeout(() => { if (G.st !== back) return; startExKeep(); }, 1100);
      return;
    }
    G.st = n; G.last = m; FZ.snd(!!m.c); L.step++;
    if (e.sol && L.step < e.sol.length && !mate) {
      L.state = 'wait'; FZ.render();
      L.timer = setTimeout(() => { const r = FZ.fromUci(G.st, e.sol[L.step]); if (r) { G.st = FZ.make(G.st, r); G.last = r; L.step++; } L.state = 'play'; G.legal = legalNow(); FZ.render(); }, 600);
      return;
    }
    success(mate ? 'Mot! Ajoyib.' : e.goal === 'check' ? 'To‘g‘ri — shoh berildi!' : 'To‘g‘ri!');
  }
  function startExKeep() { const w = L.wrong; startEx(); L.wrong = w; if (w >= 2 && EX().type !== 'stars') FZ.say(EX().tip + ' (Maslahat: «Yechim» tugmasini bosib ko‘rishingiz mumkin.)'); }
  function success(t) {
    L.ok = true; L.state = 'done'; G.legal = [];
    const last = L.ei === L.les.ex.length - 1;
    if (last) { prog[L.les.id] = 1; saveProg(); }
    FZ.say(t + (last ? ' Dars tugallandi!' : ' Keyingi mashqqa o‘ting.'), 'good'); FZ.render();
  }
  function showSolution() {
    const e = EX(); clearTimeout(L.timer);
    if (e.type === 'stars') { FZ.say('Maslahat: figurani bosing — u yura oladigan kataklar nuqta bilan ko‘rinadi. Yulduzchali katakka yuring.'); return; }
    let m = null;
    if (e.sol) m = FZ.fromUci(G.st, e.sol[L.step]);
    else {
      const ms = FZ.legal(G.st);
      m = ms.find(x => {
        const n = FZ.make(G.st, x);
        if (e.goal === 'mate') return FZ.inCheck(n) && !FZ.legal(n).length;
        if (e.goal === 'check') return FZ.inCheck(n);
        if (e.goal === 'castleK') return x.cs === 'K';
        if (e.goal === 'castleQ') return x.cs === 'Q';
        if (e.goal === 'center') return ['e2e4', 'd2d4'].includes(FZ.uciOf(x));
        return true;
      });
    }
    if (m) { L.arrow = m; G.hint = { f: m.f, t: m.t }; FZ.say(`Yechim: ${FZ.san(G.st, m, FZ.legal(G.st))}. Endi shu yurishni o‘zingiz qiling.`); FZ.render(); }
  }
  function demoStep() {
    const e = EX(); if (L.step >= e.moves.length) return;
    const m = FZ.fromUci(G.st, e.moves[L.step]);
    const s = FZ.san(G.st, m, FZ.legal(G.st));
    const no = Math.floor(L.step / 2) + 1 + (L.step % 2 ? '...' : '.');
    G.st = FZ.make(G.st, m); G.last = m; L.arrow = m; FZ.snd(!!m.c); L.step++;
    FZ.say(`${no} ${s} — ${e.notes[L.step - 1] || ''}`, L.step === e.moves.length ? 'good' : '');
    if (L.step === e.moves.length) { L.ok = true; L.state = 'done'; if (L.ei === L.les.ex.length - 1) { prog[L.les.id] = 1; saveProg(); } }
    FZ.render();
  }
  function next() {
    if (L.ei < L.les.ex.length - 1) { L.ei++; startEx(); return; }
    const i = ALL.indexOf(L.les);
    if (i < ALL.length - 1) startLesson(ALL[i + 1].id); else open();
  }

  /* ---------------- Ko'rinish ---------------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function mark(i) { return G.phase === 'learn' && L.view === 'lesson' && L.stars.has(i) ? '<span class="lstar">★</span>' : ''; }
  function arrows() {
    if (G.phase !== 'learn' || !L.arrow) return [];
    return [{ f: L.arrow.f, t: L.arrow.t, col: '#d6ae3a', w: .2, op: .85 }];
  }
  function panel() {
    const el = $('#learn'), ctl = $('#lctl'); if (!el) return;
    if (L.view === 'list') {
      const done = ALL.filter(l => prog[l.id]).length;
      el.innerHTML = `<div class="lprog"><div><b>${done}</b> / ${ALL.length} dars tugallandi</div><div class="lbar"><i style="width:${done / ALL.length * 100}%"></i></div></div>` +
        MODULES.map((m, mi) => `<div class="lmod"><h3>${mi + 1}. ${esc(m.t)}</h3><p>${esc(m.d)}</p>${m.lessons.map(l => `<button class="lles${prog[l.id] ? ' ok' : ''}" data-l="${l.id}"><i>${prog[l.id] ? '✓' : ''}</i><span><b>${esc(l.t)}</b><small>${esc(l.d)}</small></span></button>`).join('')}</div>`).join('');
      for (const b of el.querySelectorAll('.lles')) b.onclick = () => startLesson(b.dataset.l);
      const nextL = ALL.find(l => !prog[l.id]);
      ctl.hidden = false;
      ctl.innerHTML = `<button class="new" id="lGo">${nextL ? (done ? 'Davom etish: ' : 'Boshlash: ') + esc(nextL.t) : 'Hammasi tugallandi — qaytadan ko‘rish'}</button>`;
      $('#lGo').onclick = () => startLesson((nextL || ALL[0]).id);
      return;
    }
    const l = L.les, e = EX();
    el.innerHTML = `<div class="lhead"><button id="lBack" aria-label="Darslar ro‘yxati">‹ Darslar</button><span>${esc(MODULES[l.mi].t)}</span></div>
      <h2 class="ltitle">${esc(l.t)}</h2>
      <div class="ltxt">${l.txt.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="lsteps">${l.ex.map((x, i) => `<i class="${i < L.ei || (i === L.ei && L.ok) ? 'ok' : i === L.ei ? 'on' : ''}"></i>`).join('')}<span>Mashq ${L.ei + 1} / ${l.ex.length}</span></div>`;
    $('#lBack').onclick = open;
    ctl.hidden = false;
    const I = { re: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5V1L6 7l6 6V9a6 6 0 11-6 6H4a8 8 0 108-10z"/></svg>', sol: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 21h6v-1H9zm3-19a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/></svg>', play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' };
    const lastAll = L.ei === l.ex.length - 1 && ALL.indexOf(l) === ALL.length - 1;
    const nextTxt = L.ei < l.ex.length - 1 ? 'Keyingi mashq' : lastAll ? 'Darslar ro‘yxati' : 'Keyingi dars';
    if (e.type === 'info') ctl.innerHTML = `<button class="new" id="lOk">Tushundim — ${nextTxt.toLowerCase()}</button>`;
    else if (e.type === 'demo') ctl.innerHTML = `<button id="lRe">${I.re}Boshidan</button><button id="lStep" ${L.ok ? 'disabled' : ''}>${I.play}Keyingi yurish</button><button class="new" id="lNext" ${L.ok ? '' : 'disabled'}>${nextTxt}</button>`;
    else ctl.innerHTML = `<button id="lRe">${I.re}Qayta</button><button id="lSol" ${L.ok ? 'disabled' : ''}>${I.sol}${e.type === 'stars' ? 'Maslahat' : 'Yechim'}</button><button class="new" id="lNext" ${L.ok ? '' : 'disabled'}>${nextTxt}</button>`;
    if ($('#lOk')) $('#lOk').onclick = () => { prog[l.id] = l.ex.length === 1 ? 1 : prog[l.id]; if (L.ei === l.ex.length - 1) { prog[l.id] = 1; saveProg(); } next(); };
    if ($('#lRe')) $('#lRe').onclick = startEx;
    if ($('#lStep')) $('#lStep').onclick = demoStep;
    if ($('#lSol')) $('#lSol').onclick = showSolution;
    if ($('#lNext')) $('#lNext').onclick = next;
  }
  const canMove = () => G.phase === 'learn' && L.view === 'lesson' && L.state === 'play' && G.st.t === 'w';

  // Bulutdan yangi ma'lumot kelganda darslar holatini qayta o'qish
  function reload() { try { prog = JSON.parse(localStorage.getItem('ace-learn') || '{}'); } catch (e) {} if (G.phase === 'learn' && typeof panel === 'function') FZ.render(); }
  window.LEARN = { open, mark, arrows, panel, canMove, move, MODULES, ALL, reload };
  if (location.hash === '#organish') open();
})();
