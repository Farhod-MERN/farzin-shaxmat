/* Ace Chess — «Mashg‘ulot» bo‘limi:
   Xatolarim (takrorlash), Debyut trener, Endshpil trener, Tahlil taxtasi (PGN/FEN), O‘yinlar arxivi */
(() => {
  const FZ = window.FZ, G = FZ.G, $ = s => document.querySelector(s);
  const START = FZ.START;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
  const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const DAY = 86400000;

  /* ================= Ma'lumotlar ================= */
  // Debyutlar: c — siz o'ynaydigan rang
  const OPENINGS = [
    { id: 'italian', name: 'Italyan partiyasi', c: 'w', d: 'Fil c4 maydoniga chiqib, f7 nuqtasiga bosim qiladi. Tez rivojlanish va rokirovka — yangi boshlovchilar uchun eng yaxshi debyut.',
      lines: [['Sokin yo‘l (Giuoco Pianissimo)', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8'],
              ['Ikki ot himoyasiga qarshi', 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8e7 e1g1 e8g8 f1e1 d7d6']] },
    { id: 'ruy', name: 'Ispan partiyasi', c: 'w', d: 'Fil b5 orqali c6 dagi otga bosim qiladi — markazdagi e5 piyodasini zaiflashtirish uchun. Grossmeysterlarning eng sevimli debyutlaridan.',
      lines: [['Yopiq variant', 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8'],
              ['Berlin himoyasi', 'e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6 b5c6 d7c6 d4e5 d6f5 d1d8 e8d8']] },
    { id: 'scotch', name: 'Shotland partiyasi', c: 'w', d: 'Markazni darhol d4 bilan ochadi. Ochiq va faol o‘yin.',
      lines: [['Asosiy yo‘l', 'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 f8c5 c1e3 d8f6 c2c3 g8e7 f1c4']] },
    { id: 'qgd', name: 'Farzin gambiti', c: 'w', d: 'c4 piyodasi bilan qora markazini (d5) so‘roqqa tutadi. Mustahkam va pozitsion o‘yin.',
      lines: [['Rad etilgan gambit', 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 b8d7 a1c1 c7c6'],
              ['Qabul qilingan gambit', 'd2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4 c7c5 e1g1 a7a6']] },
    { id: 'london', name: 'London tizimi', c: 'w', d: 'Bir xil tuzilma: d4, Ff4, e3, c3. Ko‘p nazariya yodlash shart emas — havaskorlar uchun qulay.',
      lines: [['d5 ga qarshi', 'd2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 b1d2 e7e6 g1f3 f8d6 f4g3 e8g8 f1d3'],
              ['Shoh hind tuzilmasiga qarshi', 'd2d4 g8f6 c1f4 g7g6 e2e3 f8g7 g1f3 e8g8 f1e2 d7d6 h2h3']] },
    { id: 'sicilian', name: 'Sitsiliya himoyasi', c: 'b', d: 'e4 ga qarshi eng mashhur va eng o‘tkir javob. Qora tomon assimetrik, jangovar o‘yin oladi.',
      lines: [['Naydorf varianti', 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3 e7e5 d4b3 c8e6'],
              ['Alapin (2.c3) ga qarshi', 'e2e4 c7c5 c2c3 g8f6 e4e5 f6d5 d2d4 c5d4 g1f3 b8c6 c3d4 d7d6']] },
    { id: 'french', name: 'Fransuz himoyasi', c: 'b', d: 'e6 va d5 — mustahkam piyoda zanjiri. Qora tomon keyin c5 bilan oq markazga hujum qiladi.',
      lines: [['Vinaver varianti', 'e2e4 e7e6 d2d4 d7d5 b1c3 f8b4 e4e5 c7c5 a2a3 b4c3 b2c3 g8e7'],
              ['Ilgarilangan variant', 'e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6 a2a3 c5c4']] },
    { id: 'caro', name: 'Karo-Kann himoyasi', c: 'b', d: 'c6 va d5 — ishonchli himoya. Oq maydonli fil piyodalar zanjiridan oldin chiqariladi.',
      lines: [['Klassik variant', 'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6 h2h4 h7h6 g1f3 b8d7'],
              ['Ilgarilangan variant', 'e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5 e1g1 b8c6']] },
    { id: 'kid', name: 'Shoh hind himoyasi', c: 'b', d: 'Qora markazni oqqa beradi, keyin e5 yoki c5 bilan unga hujum qiladi. Hujumkor o‘yin yoqtiruvchilar uchun.',
      lines: [['Klassik variant', 'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5 e1g1 b8c6 d4d5 c6e7']] },
  ];
  // Debyut nomlari (eng uzun mos kelgan boshlanish tanlanadi)
  const NAMES = [
    ['e2e4', 'Shoh piyodasi debyuti'], ['d2d4', 'Farzin piyodasi debyuti'], ['c2c4', 'Ingliz debyuti'], ['g1f3', 'Reti debyuti'],
    ['e2e4 e7e5', 'Ochiq o‘yin'], ['e2e4 c7c5', 'Sitsiliya himoyasi'], ['e2e4 e7e6', 'Fransuz himoyasi'], ['e2e4 c7c6', 'Karo-Kann himoyasi'],
    ['e2e4 d7d5', 'Skandinaviya himoyasi'], ['e2e4 g8f6', 'Alyoxin himoyasi'], ['e2e4 d7d6', 'Pirts himoyasi'], ['e2e4 g7g6', 'Zamonaviy himoya'],
    ['e2e4 e7e5 f2f4', 'Shoh gambiti'], ['e2e4 e7e5 g1f3 g8f6', 'Petrov himoyasi'], ['e2e4 e7e5 g1f3 b8c6 f1c4', 'Italyan partiyasi'],
    ['e2e4 e7e5 g1f3 b8c6 f1c4 g8f6', 'Ikki ot himoyasi'], ['e2e4 e7e5 g1f3 b8c6 f1b5', 'Ispan partiyasi'], ['e2e4 e7e5 g1f3 b8c6 f1b5 g8f6', 'Ispan partiyasi: Berlin himoyasi'],
    ['e2e4 e7e5 g1f3 b8c6 d2d4', 'Shotland partiyasi'], ['e2e4 e7e5 g1f3 d7d6', 'Filidor himoyasi'],
    ['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6', 'Sitsiliya: Naydorf varianti'], ['e2e4 c7c5 c2c3', 'Sitsiliya: Alapin varianti'],
    ['e2e4 e7e6 d2d4 d7d5 b1c3 f8b4', 'Fransuz: Vinaver varianti'], ['e2e4 e7e6 d2d4 d7d5 e4e5', 'Fransuz: ilgarilangan variant'],
    ['e2e4 c7c6 d2d4 d7d5 e4e5', 'Karo-Kann: ilgarilangan variant'],
    ['d2d4 d7d5 c2c4', 'Farzin gambiti'], ['d2d4 d7d5 c2c4 d5c4', 'Farzin gambiti (qabul qilingan)'], ['d2d4 d7d5 c2c4 e7e6', 'Farzin gambiti (rad etilgan)'],
    ['d2d4 d7d5 c2c4 c7c6', 'Slavyan himoyasi'], ['d2d4 d7d5 c1f4', 'London tizimi'], ['d2d4 g8f6 c1f4', 'London tizimi'], ['d2d4 f7f5', 'Golland himoyasi'],
    ['d2d4 g8f6 c2c4 g7g6', 'Shoh hind himoyasi'], ['d2d4 g8f6 c2c4 g7g6 b1c3 d7d5', 'Grunfeld himoyasi'], ['d2d4 g8f6 c2c4 e7e6 b1c3 f8b4', 'Nimsovich himoyasi'],
  ];
  function openingName(uciList) {
    const s = uciList.join(' ');
    let best = '';
    for (const [p, n] of NAMES) if ((s === p || s.startsWith(p + ' ')) && p.length >= (best.p || '').length) best = { p, n };
    return best ? best.n : '';
  }
  // Endshpillar: siz navbatdagi tomon bilan o'ynaysiz; raqib — Stockfish to'liq kuchda
  const ENDGAMES = [
    { id: 'kq', title: 'Farzin bilan mot', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', goal: 'win', lvl: 1,
      d: 'Farzin va shoh bilan yolg‘iz shohni mot qiling. Farzin bilan shohni chetga siqing, keyin o‘z shohingizni yaqinlashtiring. Pat qilib qo‘ymang!' },
    { id: 'kr', title: 'Ruh bilan mot', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', goal: 'win', lvl: 1,
      d: 'Ruh chiziq bilan shohni “qafas”ga oladi, shohlar qarama-qarshi turganda ruh shoh berib, qafasni toraytiradi.' },
    { id: 'krr', title: 'Ikki ruh bilan mot (zinapoya)', fen: '8/8/3k4/8/8/8/8/R3K2R w - - 0 1', goal: 'win', lvl: 1,
      d: 'Ikki ruh navbatma-navbat qatorlarni yopadi — “zinapoya” usuli. Shohingiz kerak emas.' },
    { id: 'kp', title: 'Piyodani farzinga chiqarish', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', goal: 'promote', lvl: 2,
      d: 'Shoh piyodadan oldinda turibdi — bu yutuqli pozitsiya. Oppozitsiyani ushlang va piyodani farzinga aylantiring.' },
    { id: 'lucena', title: 'Lusena pozitsiyasi', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', goal: 'promote', lvl: 3,
      d: 'Ruhli endshpilning eng muhim pozitsiyasi. Avval ruh bilan raqib shohini chetga suring, keyin o‘z ruhingiz bilan “ko‘prik” quring (ruh 4-qatorga).' },
    { id: 'philidor', title: 'Filidor himoyasi (durang)', fen: '4k3/7R/8/3KP3/8/8/8/r7 b - - 0 1', goal: 'draw', hold: 25, lvl: 3,
      d: 'Siz qoralar bilan himoyadasiz. Ruhingizni 6-qatorga qo‘ying va piyoda 6-qatorga chiqqach, orqadan shoh bering. 25 yurish ushlab turing.' },
    { id: 'kbb', title: 'Ikki fil bilan mot', fen: '8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1', goal: 'win', lvl: 3,
      d: 'Ikki fil yonma-yon turib diagonal “devor” quradi. Shohni burchakka suring — 50 yurish qoidasiga e’tibor bering.' },
    { id: 'kbn', title: 'Ot va fil bilan mot', fen: '8/8/8/4k3/8/8/8/1N2KB2 w - - 0 1', goal: 'win', lvl: 4,
      d: 'Eng qiyin oddiy mot. Mot faqat fil rangidagi burchakda bo‘ladi. Ustalar uchun sinov!' },
  ];

  /* ================= Holat ================= */
  const T = { tab: 'mist', sig: '', arrows: [], marks: {}, msg: '', mc: '' };
  const IMP = Object.assign({ site: 'chesscom', user: '', done: {} }, ld('ace-imp', {}));
  const I = { list: null, busy: false, err: '', batch: null };
  const saveImp = () => sv('ace-imp', { site: IMP.site, user: IMP.user, done: Object.fromEntries(Object.entries(IMP.done).slice(-300)) });
  let MIST = ld('ace-mist', []);
  const OPR = ld('ace-open', {});      // debyut liniyalari: {id:li -> marta}
  const ENDR = ld('ace-end', {});      // endshpil: {id: {ok, n}}
  const saveMist = () => sv('ace-mist', MIST.slice(-300));

  function setBoard(st, me, flip) {
    G.st = st; G.last = null; G.sel = -1; G.hint = null; G.over = null; G.me = me || st.t;
    G.flip = flip != null ? flip : G.me === 'b'; G.legal = FZ.legal(st);
  }
  function who(col) {
    if (T.run && T.run.kind === 'board') return col === 'w' ? 'Oqlar' : 'Qoralar';
    if (T.run && T.run.kind === 'open') return col === G.me ? 'Siz' : 'Debyut kitobi';
    return col === G.me ? 'Siz' : 'Ace Chess';
  }
  const dueList = () => MIST.filter(e => e.due <= Date.now()).sort((a, b) => a.due - b.due);

  /* ================= Ochish ================= */
  function open(tab) {
    if (tab) T.tab = tab;
    T.run = null; T.arrows = []; T.marks = {};
    FZ.setPhase('train');
    setBoard(FZ.fromFen(START), 'w', false);
    const n = dueList().length;
    FZ.say(T.tab === 'mist' ? (n ? `Bugun ${n} ta xatoingizni takrorlash vaqti keldi.` : 'Xatolarim: o‘yinlaringizni tahlil qilganingizda xatolaringiz shu yerga tushadi va vaqti-vaqti bilan qayta so‘raladi.')
      : 'Mashg‘ulot turini tanlang.');
    FZ.render();
  }

  /* ================= Panel ================= */
  const TABS = [['mist', 'Xatolarim'], ['open', 'Debyutlar'], ['end', 'Endshpil'], ['board', 'Tahlil taxtasi'], ['imp', 'Import'], ['arch', 'Arxiv']];
  function panel() {
    const el = $('#train'), ctl = $('#tctl');
    let h = '', c = '';
    if (!T.run) {
      h = `<div class="ttabs">${TABS.map(([k, n]) => `<button data-tab="${k}" class="${T.tab === k ? 'on' : ''}">${n}${k === 'mist' && dueList().length ? ` <i>${dueList().length}</i>` : ''}</button>`).join('')}</div>`;
      h += ({ mist: listMist, open: listOpen, end: listEnd, board: listBoard, imp: listImp, arch: listArch })[T.tab]();
    } else h = runPanel(), c = runCtl();
    if (h + '|' + c !== T.sig) { T.sig = h + '|' + c; el.innerHTML = h; ctl.innerHTML = c; ctl.hidden = !c; const ta = $('#tPgn'); if (ta) ta.value = T.pgn || ''; }
  }
  function listMist() {
    const due = dueList(), all = MIST.length;
    const learned = MIST.filter(e => e.n >= 4).length;
    let h = `<div class="tcard"><h3>Mening xatolarim</h3><p>Tahlil qilingan o‘yinlaringizdagi xato va qo‘pol xatolar shu yerga yig‘iladi. Har birini to‘g‘ri yechsangiz, keyingi takrorlash 1, 3, 7, 21, 60 kundan keyin bo‘ladi. Xato qilsangiz — ertaga yana so‘raladi.</p>
      <div class="tstat"><div><b>${due.length}</b><small>bugun</small></div><div><b>${all}</b><small>jami</small></div><div><b>${learned}</b><small>o‘zlashtirilgan</small></div></div>
      ${due.length ? `<button class="tbig" data-a="mstart">Takrorlashni boshlash (${due.length})</button>` : `<p class="tnote">${all ? 'Bugungi takrorlashlar tugadi. Ertaga qayting!' : 'Hali xato yo‘q. Murabbiy yoki onlayn o‘yindan keyin “O‘yin tahlili”ni oching — Stockfish xatolaringizni shu yerga qo‘shadi.'}</p>`}</div>`;
    if (all) h += `<div class="tlist">${MIST.slice().sort((a, b) => a.due - b.due).slice(0, 12).map(e => `<div class="trow"><span>${esc(e.played)} <small>${e.cls === 'blun' ? 'qo‘pol xato' : 'xato'}</small></span><span>${e.due <= Date.now() ? '<b>bugun</b>' : new Date(e.due).toLocaleDateString('uz')}</span></div>`).join('')}</div>`;
    return h;
  }
  function listOpen() {
    return `<div class="tcard"><h3>Debyut trener</h3><p>Debyutni tanlang. Kitob yurishlarini o‘zingiz topasiz, raqib yurishlarini trener qiladi. Xato qilsangiz, to‘g‘ri yurish ko‘rsatiladi.</p></div>` +
      ['w', 'b'].map(c => `<h4 class="tsub">${c === 'w' ? 'Oqlar uchun' : 'Qoralar uchun'}</h4><div class="tgrid">${OPENINGS.filter(o => o.c === c).map(o => {
        const done = o.lines.filter((l, i) => OPR[o.id + ':' + i]).length;
        return `<button class="topt" data-open="${o.id}"><b>${o.name}</b><small>${o.lines.length} ta yo‘l · ${done ? `${done} tasi o‘rganilgan` : 'yangi'}</small></button>`; }).join('')}</div>`).join('');
  }
  function listEnd() {
    const L = ['', 'Oson', 'O‘rta', 'Qiyin', 'Juda qiyin'];
    return `<div class="tcard"><h3>Endshpil trener</h3><p>Raqib — Stockfish to‘liq kuchda. Yutuqli pozitsiyani oxirigacha yetkazing yoki himoyada turing.</p></div><div class="tgrid">${ENDGAMES.map(e => {
      const r = ENDR[e.id]; return `<button class="topt${r && r.ok ? ' done' : ''}" data-end="${e.id}"><b>${r && r.ok ? '✓ ' : ''}${e.title}</b><small>${L[e.lvl]} · ${e.goal === 'draw' ? 'durang qiling' : e.goal === 'promote' ? 'farzin chiqaring' : 'mot qiling'}</small></button>`; }).join('')}</div>`;
  }
  function listBoard() {
    return `<div class="tcard"><h3>Tahlil taxtasi</h3><p>Ikkala tomon uchun ham yuring — Stockfish har pozitsiyada eng yaxshi 3 yo‘lni ko‘rsatadi. Yoki boshqa saytdagi (chess.com, lichess) o‘yiningizni PGN ko‘rinishida qo‘ying.</p>
      <button class="tbig" data-a="bfree">Bo‘sh taxtada tahlil</button>
      <textarea id="tPgn" class="tta" placeholder="PGN yoki FEN ni shu yerga qo‘ying…"></textarea>
      <div class="tbtns"><button data-a="bpgn" class="pri">PGN o‘yinini tahlil qilish</button><button data-a="bfen">FEN pozitsiyani ochish</button></div>
      ${T.err ? `<p class="terr">${esc(T.err)}</p>` : ''}</div>`;
  }
  function listArch() {
    const A = ld('ace-arch', []).slice().reverse();
    if (!A.length) return '<div class="tcard"><h3>O‘yinlar arxivi</h3><p class="tnote">Hali tugagan o‘yin yo‘q. Murabbiy, yordamchi, endshpil va onlayn o‘yinlaringiz shu yerda saqlanadi (oxirgi 100 ta).</p></div>';
    return `<div class="tcard"><h3>O‘yinlar arxivi</h3><p>Oxirgi ${A.length} ta o‘yin. Istalganini Stockfish bilan qayta tahlil qiling yoki PGN sifatida nusxalang.</p></div><div class="tlist">${A.map((e, i) => {
      const op = e.f0 === START ? openingName(e.mv.slice(0, 12)) : '';
      return `<div class="trow arch"><span><b class="r${e.res}">${e.res === 'w' ? 'G‘alaba' : e.res === 'l' ? 'Mag‘lubiyat' : 'Durang'}</b> · ${esc(e.k === 'online' ? 'Onlayn: ' + e.t : e.k === 'end' ? 'Endshpil: ' + e.t : e.k === 'guide' ? 'Yordamchi: ' + e.t : e.k === 'pgn' ? 'PGN: ' + e.t : 'Murabbiy: ' + e.t)}<small>${new Date(e.d).toLocaleDateString('uz')} · ${Math.ceil(e.mv.length / 2)} yurish${op ? ' · ' + esc(op) : ''}</small></span>
        <span class="tbtn2"><button data-arch="${A.length - 1 - i}">Tahlil</button><button data-pgn="${A.length - 1 - i}">PGN</button></span></div>`; }).join('')}</div>`;
  }

  /* ================= Import: chess.com va lichess o'yinlari ================= */
  const SITEN = { chesscom: 'chess.com', lichess: 'lichess' };
  function listImp() {
    let h = `<div class="tcard"><h3>O‘yinlarni import qilish</h3><p>chess.com yoki lichess’dagi oxirgi o‘yinlaringizni yuklab, Stockfish bilan tahlil qiling. Xatolaringiz “Xatolarim”ga, aniqligingiz “O‘sishim” sahifasiga qo‘shiladi.</p>
      <div class="gseg g2 isite">${Object.keys(SITEN).map(k => `<button data-isite="${k}" class="${IMP.site === k ? 'on' : ''}">${SITEN[k]}</button>`).join('')}</div>
      <div class="link"><input id="iUser" class="inp" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${IMP.site === 'lichess' ? 'lichess’dagi nikingiz' : 'chess.com’dagi nikingiz'}" value="${esc(I.typed != null ? I.typed : IMP.user)}"><button data-a="iload"${I.busy ? ' disabled' : ''}>${I.busy ? '<span class="spin"></span>' : 'Yuklash'}</button></div>
      ${I.err ? `<p class="terr">${esc(I.err)}</p>` : ''}</div>`;
    const B = I.batch;
    if (B) h += `<div class="tcard"><h3>${B.over ? 'Tahlil tugadi' : 'Tez tahlil qilinmoqda…'}</h3><p>${B.i}/${B.q.length} o‘yin${B.over ? '' : ` · joriy o‘yin ${B.pct}%`} · topilgan xatolar: <b>${B.mist}</b></p>
      <div class="tprog2"><i style="width:${Math.round(((B.i + (B.over ? 0 : B.pct / 100)) / B.q.length) * 100)}%"></i></div>
      ${B.over ? `<div class="tbtns"><button class="pri" data-a="imist">Xatolarimni takrorlash</button><button data-a="igrow">O‘sishimni ko‘rish</button></div>` : `<div class="tbtns"><button data-a="istop">To‘xtatish</button></div>`}</div>`;
    if (I.list) {
      const todo = I.list.filter(g => !IMP.done[g.id]).length;
      h += I.list.length ? `${!B || B.over ? `<button class="tbig" data-a="ibatch"${todo ? '' : ' disabled'}>${todo ? `Yangi ${Math.min(todo, 10)} ta o‘yinni tez tahlil qilish` : 'Hammasi tahlil qilingan ✓'}</button>` : ''}
        <div class="tlist">${I.list.map((g, i) => {
          const me = meOf(g), opp = me === 'w' ? g.black : g.white, or = me === 'w' ? g.br : g.wr, r = resOf(g, me);
          return `<div class="trow arch"><span><b class="r${r}">${r === 'w' ? 'G‘alaba' : r === 'l' ? 'Mag‘lubiyat' : 'Durang'}</b> · <bdi translate="no">${esc(opp)}</bdi>${or ? ` (${or})` : ''}<small>${g.at ? new Date(g.at).toLocaleDateString('uz') : ''} · ${me === 'w' ? 'oqlar' : 'qoralar'} bilan${g.tc ? ' · ' + esc(g.tc) : ''}${IMP.done[g.id] ? ' · tahlil qilingan ✓' : ''}</small></span>
            <span class="tbtn2"><button data-imp="${i}">Tahlil</button></span></div>`; }).join('')}</div>`
        : '<div class="tcard"><p class="tnote">Bu nikda oxirgi oylarda oddiy shaxmat o‘yini topilmadi.</p></div>';
    }
    return h;
  }
  const meOf = g => (String(g.black || '').toLowerCase() === IMP.user.toLowerCase() ? 'b' : 'w');
  const resOf = (g, me) => (g.res === '1/2-1/2' ? 'd' : (g.res === '1-0') === (me === 'w') ? 'w' : 'l');
  async function fetchGames(site, user) {
    if (window.__IMPORT__) return window.__IMPORT__(site, user);
    let r = null;
    try { r = await fetch(`/api/import?site=${site}&user=${encodeURIComponent(user)}`); } catch (e) { r = null; }
    if (r && (r.headers.get('content-type') || '').includes('json')) {
      const j = await r.json().catch(() => ({}));
      if (r.ok) return j.games || [];
      if (r.status < 500) throw new Error(j.error || 'xato ' + r.status);
    }
    return direct(site, user); // server bo'lmasa yoki ishlamasa — to'g'ridan-to'g'ri brauzerdan
  }
  async function direct(site, user) {
    const RES = (w, b) => (w === 'win' ? '1-0' : b === 'win' ? '0-1' : '1/2-1/2'), out = [];
    if (site === 'lichess') {
      const r = await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(user)}?max=25&pgnInJson=true&clocks=false&evals=false&opening=false`, { headers: { Accept: 'application/x-ndjson' } });
      if (r.status === 404) throw new Error('lichess’da bunday o‘yinchi topilmadi');
      if (!r.ok) throw new Error('lichess javob bermadi (' + r.status + ')');
      for (const l of (await r.text()).split('\n')) {
        let g; try { g = JSON.parse(l); } catch (e) { continue; }
        if (g.variant !== 'standard' || !g.pgn) continue;
        const pw = g.players.white || {}, pb = g.players.black || {};
        out.push({ id: 'https://lichess.org/' + g.id, pgn: g.pgn, white: (pw.user && pw.user.name) || 'Stockfish', black: (pb.user && pb.user.name) || 'Stockfish', wr: pw.rating, br: pb.rating,
          res: g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2', at: g.createdAt || 0, tc: g.speed || '' });
      }
      return out.slice(0, 20);
    }
    const a = await fetch(`https://api.chess.com/pub/player/${user.toLowerCase()}/games/archives`);
    if (a.status === 404) throw new Error('chess.com’da bunday o‘yinchi topilmadi');
    if (!a.ok) throw new Error('chess.com javob bermadi (' + a.status + ')');
    for (const url of ((await a.json()).archives || []).slice(-3).reverse()) {
      const r = await fetch(url); if (!r.ok) continue;
      for (const g of ((await r.json()).games || []).slice().reverse()) {
        if (g.rules !== 'chess' || !g.pgn) continue;
        out.push({ id: g.url, pgn: g.pgn, white: g.white.username, black: g.black.username, wr: g.white.rating, br: g.black.rating, res: RES(g.white.result, g.black.result), at: (g.end_time || 0) * 1000, tc: g.time_class || '' });
      }
      if (out.length >= 20) break;
    }
    return out.slice(0, 20);
  }
  async function iLoad() {
    const u = (($('#iUser') && $('#iUser').value) || '').trim();
    if (!/^[A-Za-z0-9_-]{2,40}$/.test(u)) { I.err = 'Nikni to‘g‘ri yozing (lotin harflari, raqamlar, _ yoki -).'; T.sig = ''; FZ.render(); return; }
    IMP.user = u; I.typed = null; saveImp(); I.busy = true; I.err = ''; I.list = null; T.sig = ''; FZ.render();
    try { I.list = await fetchGames(IMP.site, u); FZ.say(I.list.length ? `${I.list.length} ta o‘yin topildi. Birini tanlab tahlil qiling yoki hammasini tez tahlil qiling.` : 'O‘yin topilmadi.', I.list.length ? 'good' : ''); }
    catch (e) { I.err = (e && e.message) || 'Yuklab bo‘lmadi. Internet aloqasini tekshiring.'; }
    I.busy = false; T.sig = ''; FZ.render();
  }
  function iGame(g) {
    const p = parsePgn(g.pgn), me = meOf(g), res = resOf(g, me), opp = me === 'w' ? g.black : g.white, at = g.at || Date.now();
    const A = ld('ace-arch', []);
    if (!A.some(e => e.k === 'import' && e.d === at)) FZ.archAdd({ d: at, k: 'import', t: `${opp} (${SITEN[IMP.site]})`, me, res, why: 'Import', f0: p.f0, mv: p.mv });
    return { p, me, res, at };
  }
  function iOne(i) {
    const g = I.list && I.list[i]; if (!g) return;
    try { const { p, me, res, at } = iGame(g); IMP.done[g.id] = 1; saveImp(); reviewMoves(p.f0, p.mv, me, false, { k: 'import', res, at }); }
    catch (e) { I.err = e.message; T.sig = ''; FZ.render(); }
  }
  async function iBatch() {
    if (!I.list || (I.batch && !I.batch.over)) return;
    const q = I.list.filter(g => !IMP.done[g.id]).slice(0, 10); if (!q.length) return;
    const B = I.batch = { q, i: 0, pct: 0, mist: 0, over: false, stop: false };
    FZ.say('Stockfish o‘yinlaringizni tez rejimda tekshiryapti. Bu bir necha daqiqa davom etadi — boshqa bo‘limga o‘tsangiz, to‘xtaydi.');
    T.sig = ''; FZ.render();
    const alive = () => I.batch === B && !B.stop && G.phase === 'train' && T.tab === 'imp' && !T.run;
    for (; B.i < q.length; B.i++) {
      if (!alive()) break;
      const g = q[B.i]; let info;
      try { info = iGame(g); } catch (e) { IMP.done[g.id] = 1; continue; }
      B.pct = 0; T.sig = ''; FZ.render();
      const R = await FZ.analyzeGame(info.p.f0, info.p.mv, { movetime: 150, depth: 12, alive, onStep: k => { const n = Math.round(k / Math.max(1, info.p.mv.length) * 100); if (n !== B.pct) { B.pct = n; if (alive()) { T.sig = ''; FZ.render(); } } } });
      if (!R) break;
      R.meta = { k: 'import', res: info.res, at: info.at };
      B.mist += collect(R, info.me, true);
      FZ.recordAcc(R, info.me, R.meta);
      IMP.done[g.id] = 1; saveImp();
    }
    B.over = true; if (I.batch === B) { T.sig = ''; FZ.render(); }
    if (B.i >= q.length) FZ.say(`Tayyor! ${q.length} ta o‘yin tahlil qilindi, ${B.mist} ta yangi xato “Xatolarim”ga qo‘shildi.`, 'good');
    else if (G.phase === 'train') FZ.say('Tahlil to‘xtatildi. Qolgan o‘yinlarni keyinroq davom ettirishingiz mumkin.');
  }

  /* ================= Ishlayotgan mashq paneli ================= */
  function runPanel() {
    const R = T.run;
    let h = `<div class="tcard run"><div class="trh"><b>${esc(R.title)}</b><button data-a="back">✕</button></div>`;
    if (R.sub) h += `<p class="tsub2">${R.sub}</p>`;
    if (T.msg) h += `<div class="tmsg ${T.mc}">${T.msg}</div>`;
    if (R.kind === 'board') {
      const L = R.lines;
      h += `<div class="tev">${R.busy ? '<span class="spin"></span> Stockfish hisoblayapti…' : L ? `Baho: <b>${fmtEv(L[0].v, G.st.t)}</b> · ${R.d} yurish chuqurlik` : ''}</div>`;
      if (L) h += `<div class="tlines">${L.map((l, i) => `<div><b>${fmtEv(l.v, G.st.t)}</b> ${esc(FZ.pvSan(G.st, l.pv || [l.u]))}</div>`).join('')}</div>`;
      const op = R.f0 === START ? openingName(R.mv) : ''; if (op) h += `<p class="tsub2">Debyut: ${esc(op)}</p>`;
      h += `<div class="tbtns"><button data-a="bcopy">FEN nusxalash</button><button data-a="bplay">Shu pozitsiyadan Stockfish’ga qarshi o‘ynash</button></div>`;
    }
    if (R.kind === 'mist') h += `<div class="tbtns">${R.state === 'done' ? `<button class="pri" data-a="mnext">${R.q.length ? 'Keyingisi →' : 'Yakunlash'}</button>` : `<button data-a="mshow">Javobni ko‘rsatish</button><button data-a="mskip">O‘tkazib yuborish</button>`}</div>`;
    if (R.kind === 'open') h += `<div class="tprog">${R.line.map((u, i) => `<i class="${i < R.i ? 'ok' : i === R.i ? 'cur' : ''}"></i>`).join('')}</div>` +
      `<div class="tbtns">${R.state === 'done' ? `<button class="pri" data-a="onext">Keyingi yo‘l →</button><button data-a="orep">Qayta</button>` : `<button data-a="ohint">Ko‘rsatish</button>`}</div>`;
    return h + '</div>';
  }
  function runCtl() {
    if (!T.run || T.run.kind !== 'board') return '';
    return `<button data-a="bundo">↶<br>Orqaga</button><button data-a="bstart">⏮<br>Boshiga</button><button data-a="bflip">⇅<br>Aylantirish</button><button data-a="back">✕<br>Chiqish</button>`;
  }
  const fmtEv = (v, t) => { const w = t === 'w' ? v : -v; if (Math.abs(w) >= 50000) return (w > 0 ? '+M' : '-M') + (100000 - Math.abs(w)); return (w > 0 ? '+' : '') + (w / 100).toFixed(2); };

  /* ================= Xatolarim ================= */
  function collect(R, me, quiet) {
    let add = 0;
    for (let j = 0; j < R.cls.length; j++) {
      const c = R.cls[j];
      if (!(c === 'mist' || c === 'blun') || R.pos[j].t !== me || !R.an[j] || !R.an[j].best) continue;
      const fen = FZ.toFen(R.pos[j]), id = fen.split(' ').slice(0, 4).join(' ');
      if (MIST.some(e => e.id === id)) continue;
      MIST.push({ id, fen, best: R.an[j].best, ev: R.ev[j], played: R.sans[j], cls: c, due: Date.now(), n: 0, at: Date.now(), u: Date.now(), ph: FZ.phaseOf(R.pos[j], j), src: (R.meta && R.meta.k) || '' }); add++;
    }
    if (add) { saveMist(); if (!quiet) FZ.say(`Tahlil tayyor. ${add} ta xatoingiz “Mashg‘ulot → Xatolarim” bo‘limiga qo‘shildi.`, ''); }
    return add;
  }
  function mStart() {
    const q = dueList().map(e => e.id);
    if (!q.length) return;
    T.run = { kind: 'mist', title: 'Xatolarimni takrorlash', q, ok: 0, tot: q.length };
    mNext();
  }
  function mNext() {
    const R = T.run;
    if (!R.q.length) { const ok = R.ok, tot = R.tot; T.run = null; T.tab = 'mist'; open(); FZ.say(`Takrorlash tugadi: ${tot} tadan ${ok} tasini birinchi urinishda topdingiz.`, ok * 2 >= tot ? 'good' : ''); return; }
    R.e = MIST.find(e => e.id === R.q.shift()); if (!R.e) return mNext();
    R.state = 'play'; R.tries = 0; T.arrows = [];
    setBoard(FZ.fromFen(R.e.fen));
    R.sub = `${R.tot - R.q.length}/${R.tot} · ${G.st.t === 'w' ? 'Oqlar' : 'Qoralar'} yuradi`;
    T.msg = `O‘yinda bu yerda siz <b>${esc(R.e.played)}</b> qilgansiz — bu ${R.e.cls === 'blun' ? 'qo‘pol xato' : 'xato'} edi. Yaxshiroq yurishni toping.`; T.mc = '';
    FZ.render();
  }
  async function mMove(m) {
    const R = T.run, e = R.e, st = G.st, u = FZ.uciOf(m), ms = FZ.san(st, m, FZ.legal(st));
    R.state = 'wait'; T.msg = `${esc(ms)} — tekshirilmoqda…`; T.mc = ''; G.sel = -1; FZ.render();
    let ok = u === e.best, reply = null, nx = FZ.make(st, m);
    if (!ok) {
      if (!FZ.legal(nx).length) ok = FZ.inCheck(nx);
      else {
        const a = await FZ.sfGo(FZ.toFen(nx), { movetime: 600, depth: 18 });
        if (T.run !== R) return;
        const sg = nx.t === 'w' ? 1 : -1, evW = !a ? { cp: 0 } : a.mate !== undefined ? { mate: a.mate * sg } : { cp: a.cp * sg };
        const w = st.t === 'w', loss = Math.max(0, w ? FZ.wp(e.ev) - FZ.wp(evW) : FZ.wp(evW) - FZ.wp(e.ev));
        ok = loss < 5; reply = a && a.best;
      }
    }
    if (ok) {
      if (!R.tries) R.ok++;
      e.n = R.tries ? 0 : e.n + 1; e.due = Date.now() + (R.tries ? DAY : [1, 3, 7, 21, 60][Math.min(e.n - 1, 4)] * DAY); e.u = Date.now(); saveMist();
      R.state = 'done'; T.mc = 'good'; T.arrows = [{ f: m.f, t: m.t, col: '#19b05a', w: .19, op: .9 }];
      T.msg = `To‘g‘ri! <b>${esc(ms)}</b>.` + (u !== e.best ? ` Stockfish’ning eng yaxshisi ${esc(FZ.sanU(st, e.best))} edi.` : '') + ` Keyingi takrorlash: ${R.tries ? 'ertaga' : [1, 3, 7, 21, 60][Math.min(e.n - 1, 4)] + ' kundan keyin'}.`;
      G.st = st; FZ.render(); return;
    }
    R.tries++; R.state = 'play'; T.mc = 'bad'; T.arrows = [{ f: m.f, t: m.t, col: '#e2412b', w: .19, op: .9 }];
    T.msg = `${esc(ms)} ham yaxshi emas${reply ? `: raqib ${esc(FZ.sanU(nx, reply))} bilan javob beradi` : ''}. Yana urinib ko‘ring.`;
    FZ.render();
  }
  function mShow() {
    const R = T.run, e = R.e, m = FZ.fromUci(G.st, e.best);
    e.n = 0; e.due = Date.now() + DAY; e.u = Date.now(); saveMist();
    R.state = 'done'; R.tries++; T.mc = ''; T.arrows = m ? [{ f: m.f, t: m.t, col: '#3fb7a8', w: .19, op: .9 }] : [];
    T.msg = `Javob: <b>${esc(FZ.sanU(G.st, e.best))}</b>. Strelkaga qarab, nega bu yurish kuchli ekanini o‘ylab ko‘ring. Bu pozitsiya ertaga yana so‘raladi.`;
    FZ.render();
  }

  /* ================= Debyut trener ================= */
  function oStart(id, li) {
    const o = OPENINGS.find(x => x.id === id); if (!o) return;
    if (li == null) { const fresh = o.lines.map((l, i) => i).filter(i => !OPR[id + ':' + i]); li = fresh.length ? fresh[0] : Math.floor(Math.random() * o.lines.length); }
    const [lname, ucis] = o.lines[li];
    T.run = { kind: 'open', o, li, title: o.name, sub: `${lname} · siz ${o.c === 'w' ? 'oqlar' : 'qoralar'} bilan`, line: ucis.split(' '), i: 0, miss: 0, tries: 0, state: 'play' };
    setBoard(FZ.fromFen(START), o.c, o.c === 'b'); G.hist = []; G.moves = [];
    T.arrows = []; T.msg = esc(o.d); T.mc = '';
    oAuto();
  }
  function oPlay(u) { const m = FZ.fromUci(G.st, u); G.st = FZ.make(G.st, m); G.last = m; G.legal = FZ.legal(G.st); FZ.snd(!!m.c); }
  function oAuto() {
    const R = T.run;
    if (R.i >= R.line.length) return oDone();
    if (G.st.t !== R.o.c) { setTimeout(() => { if (T.run !== R) return; oPlay(R.line[R.i]); R.i++; if (R.i >= R.line.length) oDone(); else FZ.render(); }, 450); }
    FZ.render();
  }
  function oMove(m) {
    const R = T.run, u = FZ.uciOf(m), want = R.line[R.i];
    if (u === want) {
      oPlay(u); R.i++; R.tries = 0; T.arrows = []; T.mc = 'good'; T.msg = `To‘g‘ri: <b>${esc(sanAt(R.i - 1))}</b>.`;
      oAuto(); return;
    }
    R.tries++; R.miss++; T.mc = 'bad';
    const wm = FZ.fromUci(G.st, want);
    if (R.tries >= 2 && wm) { T.arrows = [{ f: wm.f, t: wm.t, col: '#3fb7a8', w: .19, op: .9 }]; T.msg = `Kitob yurishi: <b>${esc(FZ.sanU(G.st, want))}</b> — strelka bo‘yicha yuring.`; }
    else T.msg = `Bu debyutning asosiy yo‘li emas. Yana o‘ylab ko‘ring (rivojlanish, markaz, rokirovka).`;
    G.sel = -1; FZ.render();
  }
  function sanAt(i) { let st = FZ.fromFen(START); for (let k = 0; k < i; k++) st = FZ.make(st, FZ.fromUci(st, T.run.line[k])); return FZ.sanU(st, T.run.line[i]); }
  function oHint() { const R = T.run, wm = FZ.fromUci(G.st, R.line[R.i]); if (!wm) return; R.tries = 2; R.miss++; T.arrows = [{ f: wm.f, t: wm.t, col: '#3fb7a8', w: .19, op: .9 }]; T.msg = `Kitob yurishi: <b>${esc(FZ.sanU(G.st, R.line[R.i]))}</b>.`; T.mc = ''; FZ.render(); }
  function oDone() {
    const R = T.run; R.state = 'done';
    const k = R.o.id + ':' + R.li; if (!R.miss) { OPR[k] = (OPR[k] || 0) + 1; sv('ace-open', OPR); }
    T.mc = R.miss ? '' : 'good'; T.arrows = [];
    T.msg = R.miss ? `Yo‘l tugadi, ${R.miss} ta xato bilan. Xatosiz o‘tguncha takrorlang.` : 'Ajoyib! Bu yo‘lni xatosiz o‘tdingiz.';
    FZ.render();
  }

  /* ================= Endshpil ================= */
  function eStart(id) {
    const e = ENDGAMES.find(x => x.id === id); if (!e) return;
    T.run = null;
    FZ.startGame({ id: e.id, fen: e.fen, title: e.title, goal: e.goal, hold: e.hold || 0, intro: e.d });
  }
  function endResult(C, ok) {
    const r = ENDR[C.id] || { ok: 0, n: 0 }; r.n++; if (ok) r.ok++; ENDR[C.id] = r; sv('ace-end', ENDR);
  }

  /* ================= Tahlil taxtasi ================= */
  function bStart(st, title, mv, f0) {
    T.run = { kind: 'board', title: title || 'Tahlil taxtasi', hist: [], mv: mv || [], f0: f0 || FZ.toFen(st), lines: null, busy: false };
    setBoard(st, st.t, false); G.me = st.t; T.arrows = []; T.msg = ''; T.mc = '';
    bAnalyze();
  }
  async function bAnalyze() {
    const R = T.run; if (!R || R.kind !== 'board') return;
    const st = G.st, n = FZ.legal(st).length;
    R.lines = null; T.arrows = [];
    if (!n) { R.busy = false; T.msg = FZ.inCheck(st) ? 'Shoh-mot.' : 'Pat.'; FZ.render(); return; }
    T.msg = ''; R.busy = true; FZ.render();
    const tok = R.tok = {};
    const x = await FZ.sfMulti(FZ.toFen(st), Math.min(3, n), 1500);
    if (T.run !== R || R.tok !== tok) return;
    R.busy = false;
    if (x) { R.lines = x.lines.slice().sort((a, b) => b.v - a.v); R.d = x.d;
      T.arrows = R.lines.map((l, i) => { const m = FZ.fromUci(st, l.u); return m ? { f: m.f, t: m.t, col: ['#19b05a', '#7dbb4c', '#c8b04a'][i], w: [.2, .15, .12][i], op: [.9, .75, .6][i] } : null; }).filter(Boolean); }
    FZ.render();
  }
  function bMove(m) {
    const R = T.run;
    if (FZ.SF.w && R.busy) FZ.SF.w.postMessage('stop');
    R.hist.push({ st: G.st, last: G.last }); R.mv.push(FZ.uciOf(m));
    G.st = FZ.make(G.st, m); G.last = m; G.sel = -1; G.me = G.st.t; G.legal = FZ.legal(G.st); FZ.snd(!!m.c);
    bAnalyze();
  }
  function bUndo(all) {
    const R = T.run; if (!R.hist.length) return;
    if (FZ.SF.w && R.busy) FZ.SF.w.postMessage('stop');
    const h = all ? R.hist[0] : R.hist[R.hist.length - 1];
    if (all) { R.hist = []; R.mv = []; } else { R.hist.pop(); R.mv.pop(); }
    G.st = h.st; G.last = h.last; G.me = G.st.t; G.legal = FZ.legal(G.st); bAnalyze();
  }

  // PGN o'qish
  function parsePgn(txt) {
    const tags = {}; txt.replace(/\[(\w+)\s+"([^"]*)"\]/g, (_, k, v) => { tags[k] = v; return ''; });
    let body = txt.replace(/\[[^\]]*\]/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
    let prev; do { prev = body; body = body.replace(/\([^()]*\)/g, ' '); } while (body !== prev);
    body = body.replace(/\$\d+/g, ' ').replace(/\d+\.(\.\.)?/g, ' ').replace(/(1-0|0-1|1\/2-1\/2|\*)\s*$/, ' ');
    const toks = body.split(/\s+/).filter(Boolean);
    const f0 = tags.FEN || START;
    let st = FZ.fromFen(f0); const mv = [];
    const norm = s => s.replace(/[+#!?]/g, '').replace(/0/g, 'O').replace(/^([NBRQK])x?/, '$1');
    for (const t of toks) {
      if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)) break;
      const L = FZ.legal(st), want = norm(t);
      let m = L.find(x => norm(FZ.san(st, x, L)) === want);
      if (!m) m = L.find(x => norm(FZ.san(st, x, L)).replace('x', '') === want.replace('x', ''));
      if (!m) throw new Error(`“${t}” yurishini tushunib bo‘lmadi (${mv.length + 1}-yarim yurish).`);
      mv.push(FZ.uciOf(m)); st = FZ.make(st, m);
    }
    if (!mv.length) throw new Error('PGN ichida yurish topilmadi.');
    return { f0, mv, tags };
  }
  function reviewMoves(f0, mv, me, fromOnline, meta) {
    let st = FZ.fromFen(f0); const hist = [], sans = [], moves = [], keys = {}; keys[FZ.key(st)] = 1; let last = null;
    for (const u of mv) {
      const m = FZ.fromUci(st, u); if (!m) break;
      sans.push(FZ.san(st, m, FZ.legal(st))); hist.push({ st, last, keys: { ...keys } });
      st = FZ.make(st, m); last = m; moves.push(m); const k = FZ.key(st); keys[k] = (keys[k] || 0) + 1;
    }
    T.run = null;
    G.hist = hist; G.sans = sans; G.moves = moves; G.st = st; G.last = last; G.keys = keys; G.me = me || 'w'; G.flip = G.me === 'b'; G.over = null; G.fromOnline = !!fromOnline;
    FZ.startReview(meta || { k: fromOnline ? 'online' : 'arch' });
  }
  function toPgn(e) {
    let st = FZ.fromFen(e.f0); const out = []; let n = +(e.f0.split(' ')[5] || 1);
    e.mv.forEach((u, i) => { const m = FZ.fromUci(st, u); if (!m) return; const s = FZ.san(st, m, FZ.legal(st));
      if (st.t === 'w') out.push(n + '.'); else if (i === 0) out.push(n + '...');
      out.push(s.replace(/[\uFE0E]/g, '')); if (st.t === 'b') n++; st = FZ.make(st, m); });
    const res = e.res === 'd' ? '1/2-1/2' : (e.res === 'w') === (e.me === 'w') ? '1-0' : '0-1';
    const x9 = /[A-Ha-h]/.test(e.f0.split(' ')[2] || '');
    const hdr = `[Event "Ace Chess"]\n[Site "acechess.vercel.app"]\n[Date "${new Date(e.d).toISOString().slice(0, 10).replace(/-/g, '.')}"]\n[White "${e.me === 'w' ? 'Siz' : e.t}"]\n[Black "${e.me === 'b' ? 'Siz' : e.t}"]\n[Result "${res}"]\n` + (x9 ? '[Variant "Chess960"]\n' : '') + (e.f0 !== START ? `[SetUp "1"]\n[FEN "${e.f0}"]\n` : '');
    return hdr + '\n' + out.join(' ') + ' ' + res;
  }
  async function copy(txt, what) {
    try { await navigator.clipboard.writeText(txt); FZ.say(`${what} nusxalandi.`, 'good'); }
    catch (e) { FZ.modal(what, txt, [['Yopish', null, 1]]); }
  }

  /* ================= Hodisalar ================= */
  document.addEventListener('click', ev => {
    const el = ev.target.closest('#train [data-tab],#train [data-a],#tctl [data-a],#train [data-open],#train [data-end],#train [data-arch],#train [data-pgn],#train [data-isite],#train [data-imp]');
    if (!el) return;
    const d = el.dataset;
    if (d.tab) { T.tab = d.tab; T.err = ''; open(); return; }
    if (d.isite) { if (IMP.site !== d.isite) { IMP.site = d.isite; I.list = null; I.err = ''; saveImp(); } T.sig = ''; FZ.render(); return; }
    if (d.imp != null) { iOne(+d.imp); return; }
    if (d.open) { oStart(d.open); return; }
    if (d.end) { eStart(d.end); return; }
    if (d.arch != null) { const e = ld('ace-arch', [])[+d.arch]; if (e) reviewMoves(e.f0, e.mv, e.me, e.k === 'online', { k: e.k, res: e.res, at: e.d }); return; }
    if (d.pgn != null) { const e = ld('ace-arch', [])[+d.pgn]; if (e) copy(toPgn(e), 'PGN'); return; }
    const a = d.a, R = T.run;
    if (a === 'back') { if (R && R.kind === 'board' && FZ.SF.w && R.busy) FZ.SF.w.postMessage('stop'); T.run = null; open(); return; }
    if (a === 'mstart') return mStart();
    if (a === 'iload') return iLoad();
    if (a === 'ibatch') return iBatch();
    if (a === 'istop') { if (I.batch) I.batch.stop = true; return; }
    if (a === 'imist') { I.batch = null; T.tab = 'mist'; open(); return; }
    if (a === 'igrow') { I.batch = null; if (window.GROW) window.GROW.open(); return; }
    if (a === 'mnext') return mNext();
    if (a === 'mshow' && R && R.state === 'play') return mShow();
    if (a === 'mskip' && R) { const e = R.e; e.due = Date.now() + DAY; e.u = Date.now(); saveMist(); return mNext(); }
    if (a === 'ohint' && R) return oHint();
    if (a === 'orep' && R) return oStart(R.o.id, R.li);
    if (a === 'onext' && R) return oStart(R.o.id, (R.li + 1) % R.o.lines.length);
    if (a === 'bfree') return bStart(FZ.fromFen(START), 'Tahlil taxtasi');
    if (a === 'bpgn' || a === 'bfen') {
      const txt = (($('#tPgn') && $('#tPgn').value) || '').trim(); T.pgn = txt; T.err = '';
      if (!txt) { T.err = 'Avval PGN yoki FEN matnini qo‘ying.'; T.sig = ''; FZ.render(); return; }
      try {
        if (a === 'bfen' || /^[rnbqkpRNBQKP1-8]+(\/[rnbqkpRNBQKP1-8]+){7}\s+[wb]/.test(txt)) {
          const st = FZ.fromFen(txt.split('\n')[0].trim());
          if (!st || !st.b || st.b.filter(p => p === 'K').length !== 1 || st.b.filter(p => p === 'k').length !== 1) throw new Error('FEN noto‘g‘ri.');
          return bStart(st, 'FEN pozitsiya');
        }
        const p = parsePgn(txt);
        const me = /siz|you/i.test(p.tags.Black || '') ? 'b' : 'w';
        FZ.archAdd({ d: Date.now(), k: 'pgn', t: `${p.tags.White || 'Oq'} — ${p.tags.Black || 'Qora'}`, me, res: p.tags.Result === '1/2-1/2' ? 'd' : (p.tags.Result === '1-0') === (me === 'w') ? 'w' : 'l', why: 'PGN', f0: p.f0, mv: p.mv });
        return reviewMoves(p.f0, p.mv, me, false);
      } catch (e) { T.err = e.message || 'Matnni o‘qib bo‘lmadi.'; T.sig = ''; FZ.render(); }
      return;
    }
    if (!R) return;
    if (a === 'bundo') return bUndo(false);
    if (a === 'bstart') return bUndo(true);
    if (a === 'bflip') { G.flip = !G.flip; FZ.render(); return; }
    if (a === 'bcopy') return copy(FZ.toFen(G.st), 'FEN');
    if (a === 'bplay') { if (FZ.SF.w && R.busy) FZ.SF.w.postMessage('stop'); const fen = FZ.toFen(G.st); T.run = null; FZ.startGame({ id: 'free', fen, title: 'Erkin pozitsiya', goal: 'win', intro: 'Bu pozitsiyadan Stockfish’ga qarshi o‘ynaysiz. Omad!' }); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'tPgn') T.pgn = e.target.value; });
  document.addEventListener('keydown', e => { if (e.target.id === 'iUser' && e.key === 'Enter') iLoad(); });
  document.addEventListener('input', e => { if (e.target.id === 'iUser') I.typed = e.target.value; });
  // Bulutdan yangi ma'lumot kelganda xotiradagi holatni yangilash
  function reload() {
    MIST = ld('ace-mist', []);
    for (const k of Object.keys(OPR)) delete OPR[k]; Object.assign(OPR, ld('ace-open', {}));
    for (const k of Object.keys(ENDR)) delete ENDR[k]; Object.assign(ENDR, ld('ace-end', {}));
    Object.assign(IMP, { site: 'chesscom', user: '', done: {} }, ld('ace-imp', {}));
    T.sig = ''; if (G.phase === 'train' && !T.run) FZ.render();
  }

  window.TRAIN = {
    open, panel, who, collect, endResult, openingName, OPENINGS, ENDGAMES, parsePgn, toPgn, reload, reviewMoves, dueCount: () => dueList().length, mistAll: () => MIST,
    canMove: () => !!T.run && ((T.run.kind === 'board') || (T.run.kind === 'mist' && T.run.state === 'play') || (T.run.kind === 'open' && T.run.state === 'play' && G.st.t === T.run.o.c)),
    move: m => { const R = T.run; if (!R) return; if (R.kind === 'board') bMove(m); else if (R.kind === 'mist') mMove(m); else if (R.kind === 'open') oMove(m); },
    arrows: () => T.arrows || [],
    mark: () => '',
  };
  if (location.hash === '#mashgulot') setTimeout(() => open(), 0);
})();
