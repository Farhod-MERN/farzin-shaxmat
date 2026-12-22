/* Ace Chess — interfeys tarjimasi (ruscha / inglizcha). Asosiy menyu, tugmalar va sarlavhalar tarjima qilinadi;
   murabbiy izohlari va darslar hozircha o‘zbek tilida. */
(() => {
  let L = 'uz'; try { L = localStorage.getItem('ace-lang') || 'uz'; } catch (e) {}
  window.ACE_LANG = L;
  if (L === 'uzc') return cyr();
  if (L !== 'ru' && L !== 'en') return;
  const D = {
"O‘sishim": ["Мой прогресс", "My progress"],
"Mening o‘sishim": ["Мой прогресс", "My progress"],
"📈 Mening o‘sishim": ["📈 Мой прогресс", "📈 My progress"],
"Mavzular": ["Темы", "Themes"],
"Import": ["Импорт", "Import"],
"Natijani rasm qilib ulashish": ["Поделиться результатом (картинка)", "Share result as image"],
"Natija rasmi": ["Изображение результата", "Result image"],
"Yuklab olish": ["Скачать", "Download"],
"Telegram’da ulashish": ["Поделиться в Telegram", "Share on Telegram"],
"Telegram orqali yuborish": ["Отправить через Telegram", "Send via Telegram"],
"Chess960 — figuralar tasodifiy joylashadi": ["Chess960 — фигуры расставляются случайно", "Chess960 — random piece setup"],
"Figuralar silliq harakatlansin": ["Плавное движение фигур", "Smooth piece movement"],
"Sozlamalar": ["Настройки", "Settings"],
"Har kuni kunlik masala haqida eslatish": ["Напоминать о ежедневной задаче", "Remind me about the daily puzzle"],
"Telegram’ga bog‘lash": ["Привязать Telegram", "Link Telegram"],
"Telegram orqali kirish": ["Войти через Telegram", "Sign in with Telegram"],
"🔔 Brauzer bildirishnomalarini yoqish": ["🔔 Включить уведомления браузера", "🔔 Enable browser notifications"],
"Moderatsiya": ["Модерация", "Moderation"],
"Shikoyatlar": ["Жалобы", "Reports"],
"Sayt xatolari": ["Ошибки сайта", "Site errors"],
"O‘yinchi": ["Игрок", "Player"],
"Profilga qaytish": ["Назад в профиль", "Back to profile"],
"Tavsiyalar": ["Рекомендации", "Recommendations"],
"O‘yinlardagi aniqlik": ["Точность в партиях", "Accuracy in games"],
"Onlayn reyting": ["Онлайн-рейтинг", "Online rating"],
"Xatolar qaysi bosqichda?": ["На каком этапе ошибки?", "Where do mistakes happen?"],
"Debyutlardagi natijalar": ["Результаты по дебютам", "Results by opening"],
"Masala mavzulari": ["Темы задач", "Puzzle themes"],
"Jadval ko‘rinishi": ["Таблица", "Table view"],
"O‘rtacha aniqlik": ["Средняя точность", "Average accuracy"],
"Tahlil qilingan o‘yinlar": ["Проанализированные партии", "Analysed games"],
"Zaif mavzularingiz": ["Ваши слабые темы", "Your weak themes"],
"Aralash masalalar": ["Смешанные задачи", "Mixed puzzles"],
"Motlar": ["Маты", "Mates"],
"Taktika": ["Тактика", "Tactics"],
"Strategiya": ["Стратегия", "Strategy"],
"O‘yin bosqichi": ["Стадия партии", "Game phase"],
"O‘yinlarni import qilish": ["Импорт партий", "Import games"],
"Yuklash": ["Загрузить", "Load"],
"To‘xtatish": ["Остановить", "Stop"],
"Xatolarimni takrorlash": ["Повторить мои ошибки", "Review my mistakes"],
"O‘sishimni ko‘rish": ["Посмотреть прогресс", "View progress"],
"Debyut": ["Дебют", "Opening"],
"O‘yin o‘rtasi": ["Миттельшпиль", "Middlegame"],
"Endi o‘rganayotganlar uchun. Ko‘p xato qiladi.": ["Для тех, кто только учится. Часто ошибается.", "For new learners. Makes many mistakes."],
"Oddiy tuzoqlarni ko‘radi, lekin adashadi.": ["Видит простые ловушки, но ошибается.", "Sees simple traps but still errs."],
"Ikki yurish oldinni hisoblaydi.": ["Считает на два хода вперёд.", "Calculates two moves ahead."],
"Taktikani yaxshi biladi.": ["Хорошо знает тактику.", "Knows tactics well."],
"Stockfish 1400 kuchida — odamga o‘xshab o‘ynaydi.": ["Stockfish на уровне 1400 — играет как человек.", "Stockfish at 1400 — plays like a human."],
"Stockfish 1700 kuchida — klub o‘yinchisi darajasi.": ["Stockfish на уровне 1700 — клубный игрок.", "Stockfish at 1700 — club player level."],
"Stockfish 2000 kuchida — sport ustasi darajasi.": ["Stockfish на уровне 2000 — уровень мастера спорта.", "Stockfish at 2000 — master level."],
"Stockfish 2400 kuchida — juda kuchli raqib.": ["Stockfish на уровне 2400 — очень сильный соперник.", "Stockfish at 2400 — a very strong opponent."],
"Stockfish 19 to‘liq kuchda — yutish deyarli imkonsiz.": ["Stockfish 19 в полную силу — выиграть почти невозможно.", "Full-strength Stockfish 19 — nearly unbeatable."],
"Blits": ["Блиц", "Blitz"],
"Rapid": ["Рапид", "Rapid"],
"Bullet": ["Пуля", "Bullet"],
"O‘ynash": [
"Играть",
"Play"
],
"Masalalar": [
"Задачи",
"Puzzles"
],
"Onlayn": [
"Онлайн",
"Online"
],
"Profil": [
"Профиль",
"Profile"
],
"O‘rganish": [
"Обучение",
"Learn"
],
"Mashg‘ulot": [
"Тренировка",
"Training"
],
"Reyting": [
"Рейтинг",
"Leaderboard"
],
"Ko‘rinish": [
"Оформление",
"Appearance"
],
"Ilovani o‘rnatish": [
"Установить приложение",
"Install app"
],
"Murabbiy bilan o‘ynash": [
"Игра с тренером",
"Play the coach"
],
"Rejim": [
"Режим",
"Mode"
],
"Murabbiy bilan": [
"С тренером",
"With coach"
],
"Yordamchi bilan": [
"С помощником",
"With helper"
],
"Oddiy o‘yin, murabbiy izoh beradi": [
"Обычная игра с комментариями тренера",
"Normal game with coach comments"
],
"Stockfish orqada hisoblaydi, ishorani o‘zingiz ochasiz": [
"Stockfish считает в фоне, подсказки открываете сами",
"Stockfish thinks in the background, you open hints"
],
"Rang": [
"Цвет",
"Color"
],
"Vaqt nazorati": [
"Контроль времени",
"Time control"
],
"Daraja": [
"Уровень",
"Level"
],
"Vaqtsiz": [
"Без времени",
"No clock"
],
"Orqaga": [
"Назад",
"Back"
],
"Maslahat": [
"Подсказка",
"Hint"
],
"Aylantirish": [
"Перевернуть",
"Flip"
],
"Taslim": [
"Сдаться",
"Resign"
],
"Yangi o‘yin": [
"Новая игра",
"New game"
],
"Ishora": [
"Подсказка",
"Hint"
],
"Xavflar": [
"Угрозы",
"Threats"
],
"Qaysi figura": [
"Какая фигура",
"Which piece"
],
"To‘liq javob": [
"Полный ответ",
"Full answer"
],
"Tahlil": [
"Анализ",
"Analysis"
],
"O‘yin tahlili": [
"Анализ партии",
"Game review"
],
"Xatoga o‘tish": [
"К ошибке",
"Next mistake"
],
"Durang": [
"Ничья",
"Draw"
],
"Bekor qilish": [
"Отмена",
"Cancel"
],
"Qabul qilish": [
"Принять",
"Accept"
],
"Rad etish": [
"Отклонить",
"Decline"
],
"Davom etish": [
"Продолжить",
"Continue"
],
"Raqib qidirish": [
"Найти соперника",
"Find opponent"
],
"Do‘stni taklif qilish": [
"Пригласить друга",
"Invite a friend"
],
"Do‘stlar": [
"Друзья",
"Friends"
],
"Oxirgi o‘yinlar": [
"Последние партии",
"Recent games"
],
"Kunlik o‘yinlarim": [
"Мои игры по переписке",
"My daily games"
],
"Turnirlar": [
"Турниры",
"Tournaments"
],
"Jonli o‘yinlar": [
"Живые партии",
"Live games"
],
"Tomosha": [
"Смотреть",
"Watch"
],
"Ochish": [
"Открыть",
"Open"
],
"Yaratish": [
"Создать",
"Create"
],
"Qo‘shilish": [
"Присоединиться",
"Join"
],
"Google orqali kirish": [
"Войти через Google",
"Sign in with Google"
],
"Onlayn o‘ynash": [
"Играть онлайн",
"Play online"
],
"Nik tanlang": [
"Выберите ник",
"Choose a nickname"
],
"Saqlash": [
"Сохранить",
"Save"
],
"Nikni o‘zgartirish": [
"Сменить ник",
"Change nickname"
],
"Hisobdan chiqish": [
"Выйти",
"Sign out"
],
"Do‘st qo‘shish": [
"Добавить друга",
"Add friend"
],
"O‘yinga chaqirish": [
"Вызвать на игру",
"Challenge"
],
"Chaqirish": [
"Вызвать",
"Challenge"
],
"Bloklash": [
"Заблокировать",
"Block"
],
"Blokdan chiqarish": [
"Разблокировать",
"Unblock"
],
"Shikoyat qilish": [
"Пожаловаться",
"Report"
],
"Reyting jadvali": [
"Таблица рейтинга",
"Leaderboard"
],
"Blits": [
"Блиц",
"Blitz"
],
"Kunlik": [
"По переписке",
"Daily"
],
"Umumiy": [
"Общий",
"Overall"
],
"Poyga": [
"Гонка",
"Rush"
],
"Masala reytingi": [
"Рейтинг задач",
"Puzzle rating"
],
"Poyga rekordi": [
"Рекорд гонки",
"Rush record"
],
"Kunlik masala": [
"Задача дня",
"Daily puzzle"
],
"Masala poygasi": [
"Гонка задач",
"Puzzle rush"
],
"Reytingli": [
"Рейтинговые",
"Rated"
],
"Keyingi masala": [
"Следующая задача",
"Next puzzle"
],
"Yechim": [
"Решение",
"Solution"
],
"Natijalar jadvali": [
"Турнирная таблица",
"Standings"
],
"Mening o‘yinlarim": [
"Мои партии",
"My games"
],
"Barcha juftliklar": [
"Все пары",
"All pairings"
],
"Turnirni boshlash": [
"Начать турнир",
"Start tournament"
],
"Kodni nusxalash": [
"Копировать код",
"Copy code"
],
"Yangilash": [
"Обновить",
"Refresh"
],
"Boshlash": [
"Начать",
"Start"
],
"Kutish": [
"Ожидание",
"Waiting"
],
"Xatolarim": [
"Мои ошибки",
"My mistakes"
],
"Debyutlar": [
"Дебюты",
"Openings"
],
"Endshpil": [
"Эндшпиль",
"Endgames"
],
"Tahlil taxtasi": [
"Доска анализа",
"Analysis board"
],
"Arxiv": [
"Архив",
"Archive"
],
"Mening xatolarim": [
"Мои ошибки",
"My mistakes"
],
"Debyut trener": [
"Тренер дебютов",
"Opening trainer"
],
"Endshpil trener": [
"Тренер эндшпиля",
"Endgame trainer"
],
"O‘yinlar arxivi": [
"Архив партий",
"Game archive"
],
"Bo‘sh taxtada tahlil": [
"Анализ с начальной позиции",
"Analyse from start"
],
"PGN o‘yinini tahlil qilish": [
"Анализ партии PGN",
"Analyse PGN game"
],
"FEN pozitsiyani ochish": [
"Открыть позицию FEN",
"Open FEN position"
],
"FEN nusxalash": [
"Копировать FEN",
"Copy FEN"
],
"Boshiga": [
"В начало",
"Start"
],
"Chiqish": [
"Выход",
"Exit"
],
"Javobni ko‘rsatish": [
"Показать ответ",
"Show answer"
],
"O‘tkazib yuborish": [
"Пропустить",
"Skip"
],
"Tugatish": [
"Завершить",
"Finish"
],
"Ko‘rsatish": [
"Показать",
"Show"
],
"Qayta": [
"Заново",
"Retry"
],
"Taxta": [
"Доска",
"Board"
],
"Figuralar": [
"Фигуры",
"Pieces"
],
"Boshqa": [
"Другое",
"Other"
],
"Yurish ovozi": [
"Звук ходов",
"Move sounds"
],
"Klassik": [
"Классика",
"Classic"
],
"Yashil": [
"Зелёная",
"Green"
],
"Ko‘k": [
"Синяя",
"Blue"
],
"Yog‘och": [
"Дерево",
"Wood"
],
"Yong‘oq": [
"Орех",
"Walnut"
],
"Marmar": [
"Мрамор",
"Marble"
],
"Binafsha": [
"Фиолетовая",
"Purple"
],
"Marjon": [
"Коралл",
"Coral"
],
"Muz": [
"Лёд",
"Ice"
],
"Tungi": [
"Ночная",
"Night"
],
"Fantaziya": [
"Фэнтези",
"Fantasy"
],
"Kelt": [
"Кельтские",
"Celtic"
],
"Hajmli": [
"Объёмные",
"Spatial"
],
"Qog‘oz": [
"Бумага",
"Papercut"
],
"O‘yinchoq": [
"Игрушечные",
"Toy"
],
"Minimal": [
"Минимал",
"Minimal"
],
"A’lo": [
"Отлично",
"Excellent"
],
"Yaxshi": [
"Хорошо",
"Good"
],
"Shubhali": [
"Сомнительно",
"Dubious"
],
"Xavfli": [
"Опасно",
"Risky"
],
"Tahdid": [
"Угроза",
"Threat"
],
"Siz": [
"Вы",
"You"
],
"Raqib": [
"Соперник",
"Opponent"
],
"Taktika": [
"Тактика",
"Tactics"
],
"Bugun": [
"Сегодня",
"Today"
],
"Ketma-ket": [
"Подряд",
"Streak"
],
"Vaqt": [
"Время",
"Time"
],
"Xatolar": [
"Ошибки",
"Mistakes"
],
"Yechildi": [
"Решено",
"Solved"
],
"Masala reytingingiz": [
"Ваш рейтинг задач",
"Your puzzle rating"
],
"Ketma-ket kunlar": [
"Дней подряд",
"Day streak"
],
"Lichess masalasi": [
"Задача Lichess",
"Lichess puzzle"
],
"Profilingiz": [
"Ваш профиль",
"Your profile"
],
"Til": [
"Язык",
"Language"
],
"O‘yin": [
"Игра",
"Game"
],
"Onlayn o‘yin": [
"Онлайн-игра",
"Online game"
],
"Yangi boshlovchi": [
"Новичок",
"Beginner"
],
"Boshlang‘ich": [
"Начальный",
"Novice"
],
"Havaskor": [
"Любитель",
"Amateur"
],
"O‘rta": [
"Средний",
"Intermediate"
],
"Kuchli": [
"Сильный",
"Strong"
],
"Tajribali": [
"Опытный",
"Experienced"
],
"Usta": [
"Мастер",
"Master"
],
"Xalqaro usta": [
"Международный мастер",
"International master"
],
"Grossmeyster": [
"Гроссмейстер",
"Grandmaster"
],
"Natijani ko‘rish": [
"Показать итог",
"See result"
],
"Tahlilga qaytish": [
"Вернуться к анализу",
"Back to review"
],
"Qayta o‘ynash": [
"Реванш",
"Rematch"
],
"G‘alabani olish": [
"Забрать победу",
"Claim win"
],
"Nusxa": [
"Копировать",
"Copy"
],
"Qo‘shish": [
"Добавить",
"Add"
],
"G‘alaba!": [
"Победа!",
"Victory!"
],
"Mag‘lubiyat": [
"Поражение",
"Defeat"
],
"Mashq bajarildi!": [
"Упражнение выполнено!",
"Exercise complete!"
],
"Taslim bo‘lasizmi?": [
"Сдаться?",
"Resign?"
],
"Yo‘q, davom etamiz": [
"Нет, продолжаем",
"No, keep playing"
],
"Ha, taslim": [
"Да, сдаюсь",
"Yes, resign"
],
"Yo‘q": [
"Нет",
"No"
],
"Mashg‘ulotlar": [
"Тренировки",
"Training"
],
"Qayta urinish": [
"Попробовать снова",
"Try again"
],
"Yopish": [
"Закрыть",
"Close"
]
}, k = L === 'ru' ? 0 : 1;
  const tr = s => { const t = s.trim(); const v = D[t]; return v ? s.replace(t, v[k]) : s; };
  const walk = n => {
    if (n.nodeType === 3) { const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'TEXTAREA') return;
    if (n.placeholder) { const p = tr(n.placeholder); if (p !== n.placeholder) n.placeholder = p; }
    for (const c of n.childNodes) walk(c);
  };
  const go = () => {
    document.documentElement.lang = L; walk(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();

  /* ---------- O'zbek kirill yozuvi: lotin yozuvidagi matnni avtomatik o'giramiz ---------- */
  function cyr() {
    const MAP = { a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'с', w: 'в' };
    const VOW = 'aeiouўАЕИОУЎaeiou';
    // Lotin yozuvida qoladigan nomlar va atamalar
    const KEEP = new Set(['ace', 'chess', 'stockfish', 'telegram', 'google', 'firebase', 'vercel', 'github', 'lichess', 'chess960', 'elo', 'android', 'iphone', 'ipad', 'ios', 'safari', 'chrome', 'instagram', 'youtube', 'facebook', 'windows', 'add', 'home', 'screen', 'share', 'push', 'wi', 'fi', 'shift', 'alt', 'ctrl', 'enter', 'esc', 'bullet', 'rapid', 'blitz', 'pwa', 'cburnett', 'merida', 'chessnut', 'start', 'botfather', 'mini', 'app', 'pro']);
    const AP = /[‘ʻ'`’]/;
    const up = ch => ch !== ch.toLowerCase();
    function tw(w) {
      let o = '';
      for (let i = 0; i < w.length; i++) {
        const c = w[i], lc = c.toLowerCase(), nx = w[i + 1] || '', nl = nx.toLowerCase();
        const U = up(c), all = U && (!/[A-Za-z]/.test(nx) || up(nx)) && w.length > 1;
        const out = cy => (U ? (all ? cy.toUpperCase() : cy[0].toUpperCase() + cy.slice(1)) : cy);
        if ((lc === 'o' || lc === 'g') && AP.test(nx) && nx !== '’') { o += out(lc === 'o' ? 'ў' : 'ғ'); i++; continue; }
        if (lc === 's' && nl === 'h') { o += out('ш'); i++; continue; }
        if (lc === 'c' && nl === 'h') { o += out('ч'); i++; continue; }
        if (lc === 'y' && 'oaue'.includes(nl) && nl && !(nl === 'o' && AP.test(w[i + 2] || ''))) { o += out({ o: 'ё', a: 'я', u: 'ю', e: 'е' }[nl]); i++; continue; }
        if (lc === 'e') { const pv = o[o.length - 1]; o += out(!pv || VOW.includes(pv.toLowerCase()) || pv === 'ъ' ? 'э' : 'е'); continue; }
        if (AP.test(c)) { o += 'ъ'; continue; }
        const m = MAP[lc]; o += m ? out(m) : c;
      }
      return o;
    }
    const RUN = /[A-Za-z]+(?:[‘ʻ'`’][A-Za-z]+)*/g;
    function tr(text) {
      if (!/[A-Za-z]/.test(text)) return text;
      return text.replace(RUN, (run, at, all) => {
        const pv = all[at - 1] || '', nx = all[at + run.length] || '';
        if (/[0-9_@/\\#=&%]/.test(pv) || /[0-9_@/\\=&%]/.test(nx) || (nx === ':' && all[at + run.length + 1] === '/')) return run; // e4, Nf3, nik_1, https://
        if (pv === '.' && /[A-Za-z]/.test(all[at - 2] || '') || nx === '.' && /[A-Za-z]/.test(all[at + run.length + 1] || '')) { // chess.com’dagi
          const k = run.indexOf('’'); return k > 0 ? run.slice(0, k + 1) + tw(run.slice(k + 1)) : run;
        }
        if (run.length === 1 && /[a-hA-H]/.test(run) && run !== 'u') return run;             // a–h, b fayl
        if (/^O(-O){1,2}$/.test(run)) return run;
        const k = run.indexOf('’'), head = k > 0 ? run.slice(0, k) : run;
        if (KEEP.has(head.toLowerCase()) || (head.length >= 2 && head === head.toUpperCase())) return k > 0 ? head + '’' + tw(run.slice(k + 1)) : run;
        return tw(run);
      });
    }
    const SKIP = '[translate="no"],#board,.rmoves,.board,code,pre,textarea,script,style,svg,.foot a,.pc';
    const walk = n => {
      if (n.nodeType === 3) { const p = n.parentElement; if (p && p.closest(SKIP)) return; const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; return; }
      if (n.nodeType !== 1 || n.matches(SKIP)) return;
      for (const a of ['placeholder', 'title', 'aria-label']) { const v = n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
      for (const c of n.childNodes) walk(c);
    };
    const go = () => {
      document.documentElement.lang = 'uz-Cyrl'; document.title = tr(document.title); walk(document.body);
      new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') walk(m.target); else if (m.type === 'attributes') walk(m.target); else m.addedNodes.forEach(walk); } })
        .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
    };
    window.ACE_TR = tr;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
