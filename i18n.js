/* Ace Chess — interfeys tarjimasi (ruscha / inglizcha). Asosiy menyu, tugmalar va sarlavhalar tarjima qilinadi;
   murabbiy izohlari va darslar hozircha o‘zbek tilida. */
(() => {
  let L = 'uz'; try { L = localStorage.getItem('ace-lang') || 'uz'; } catch (e) {}
  window.ACE_LANG = L;
  if (L !== 'ru' && L !== 'en') return;
  const D = {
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
})();
