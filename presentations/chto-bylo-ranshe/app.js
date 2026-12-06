/* «Что было раньше?» – игра на проектор для церковного вечера «Адвент» (столы).
 * Vanilla JS, без сборки и без fetch – работает и через file://, и на GitHub Pages.
 */
(function () {
  'use strict';

  // ---------- Категории ----------
  var CATS = {
    demo:  { name: 'Пробный вопрос', color: '#5B8CA8' },
    bible: { name: 'Библия', color: '#D4A843' },
    bh:    { name: 'Библия и история', color: '#E9C46A' },
    xmas:  { name: 'Рождество', color: '#D9827A' },
    tech:  { name: 'Изобретения', color: '#5B8CA8' },
    space: { name: 'Космос', color: '#8FB3D9' },
    games: { name: 'Игры', color: '#B9A6E0' },
    hist:  { name: 'История', color: '#5BA88C' },
    sport: { name: 'Спорт', color: '#E0A15B' }
  };

  // ---------- Пары событий ----------
  // a – карточка «1», b – карточка «2»; ans – номер карточки, которая была РАНЬШЕ.
  // y – подпись года (или ссылка на Писание, ref: true); v – год числом (до н. э. – отрицательный),
  // только для проверки разницы скриптом. Библия – по Синодальному переводу (data/synodal.json).
  var DEMO = {
    cat: 'demo',
    a: { e: '🚀', t: 'Первый человек полетел в космос', y: '1961', v: 1961 },
    b: { e: '✈️', t: 'Первый полёт самолёта', y: '1903', v: 1903 },
    ans: 2,
    diff: 'Разница – 58 лет',
    note: 'Первый полёт братьев Райт длился всего 12 секунд'
  };

  var PAIRS = [
    { cat: 'space',
      a: { e: '🌕', t: 'Человек впервые ступил на Луну', y: '1969', v: 1969 },
      b: { e: '🛰️', t: 'Запущен первый спутник Земли', y: '1957', v: 1957 },
      ans: 2, diff: 'Разница – 12 лет',
      note: 'Первый спутник был шаром размером с большой мяч – 58 см' },

    { cat: 'bible',
      a: { e: '🚢', t: 'Ной строит ковчег', y: 'Быт. 6', ref: true },
      b: { e: '⛺', t: 'Аврам уходит в землю Ханаанскую', y: 'Быт. 12', ref: true },
      ans: 1, diff: 'Между ними – целая родословная (Быт. 11:10–26)',
      note: 'Аврам – потомок Сима, сына Ноя. В путь он вышел в 75 лет (Быт. 12:4)' },

    { cat: 'tech',
      a: { e: '📱', t: 'Вышел первый iPhone', y: '2007', v: 2007 },
      b: { e: '▶️', t: 'Появился YouTube', y: '2005', v: 2005 },
      ans: 2, diff: 'Разница – 2 года',
      note: 'Первое видео на YouTube – 19 секунд про слонов в зоопарке' },

    { cat: 'xmas',
      a: { e: '🎶', t: 'Впервые спели «Тихую ночь»', y: '1818', v: 1818 },
      b: { e: '🎄', t: 'Первая электрическая гирлянда на ёлке', y: '1882', v: 1882 },
      ans: 1, diff: 'Разница – 64 года',
      note: '«Тихую ночь» впервые спели в австрийской деревне – под гитару' },

    { cat: 'bh',
      a: { e: '⭐', t: 'Рождение Иисуса Христа', y: 'ок. 6–4 до н. э.', v: -5 },
      b: { e: '🏟️', t: 'Открыт Колизей в Риме', y: '80', v: 80 },
      ans: 1, diff: 'Разница – около 85 лет',
      note: 'Иисус родился ещё при царе Ироде (Мф. 2:1), а Ирод умер около 4 года до н. э.' },

    { cat: 'tech',
      a: { e: '💡', t: 'Загорелась лампочка Эдисона', y: '1879', v: 1879 },
      b: { e: '☎️', t: 'Изобретён телефон', y: '1876', v: 1876 },
      ans: 2, diff: 'Разница – 3 года',
      note: 'Первые слова по телефону: «Мистер Ватсон, идите сюда!»' },

    { cat: 'xmas',
      a: { e: '👼', t: 'Ангел Гавриил приходит к Марии', y: 'Лк. 1:26–27', ref: true },
      b: { e: '👴', t: 'Ангел Гавриил приходит к Захарии', y: 'Лк. 1:11–19', ref: true },
      ans: 2, diff: 'Разница – около полугода',
      note: 'Когда Ангел пришёл к Марии, Елисавета была уже на шестом месяце (Лк. 1:36)' },

    { cat: 'games',
      a: { e: '🧊', t: 'Придуман кубик Рубика', y: '1974', v: 1974 },
      b: { e: '🧱', t: 'Придуман тетрис', y: '1984', v: 1984 },
      ans: 1, diff: 'Разница – 10 лет',
      note: 'Тетрис придумал московский программист Алексей Пажитнов' },

    { cat: 'tech',
      a: { e: '💬', t: 'Отправлена первая SMS', y: '1992', v: 1992 },
      b: { e: '📞', t: 'Первый звонок по мобильному телефону', y: '1973', v: 1973 },
      ans: 2, diff: 'Разница – 19 лет',
      note: 'Текст первой SMS – «Merry Christmas», то есть «Счастливого Рождества!»' },

    { cat: 'bh',
      a: { e: '🐋', t: 'Иона проповедует в Ниневии', y: 'ок. 770 до н. э.', v: -770 },
      b: { e: '🏚️', t: 'Ниневия разрушена вавилонянами и мидянами', y: '612 до н. э.', v: -612 },
      ans: 1, diff: 'Разница – около 150 лет',
      note: 'Иона жил при израильском царе Иеровоаме II (4 Цар. 14:25), а Ниневия тогда покаялась (Ион. 3:5)' },

    { cat: 'bible',
      a: { e: '🌊', t: 'Моисей ведёт народ через море', y: 'Исх. 14', ref: true },
      b: { e: '🪨', t: 'Давид побеждает Голиафа', y: '1 Цар. 17', ref: true },
      ans: 1, diff: 'По Писанию – больше 400 лет',
      note: 'От выхода из Египта до начала постройки храма Соломоном – 480 лет (3 Цар. 6:1)' },

    { cat: 'hist',
      a: { e: '🗼', t: 'Построена Эйфелева башня', y: '1889', v: 1889 },
      b: { e: '🚗', t: 'Первый автомобиль Карла Бенца', y: '1886', v: 1886 },
      ans: 2, diff: 'Разница – 3 года',
      note: 'Башню разрешили поставить всего на 20 лет – а она стоит до сих пор' },

    { cat: 'sport',
      a: { e: '🏀', t: 'Придуман баскетбол', y: '1891', v: 1891 },
      b: { e: '🏅', t: 'Первые Олимпийские игры наших дней', y: '1896', v: 1896 },
      ans: 1, diff: 'Разница – 5 лет',
      note: 'Первые баскетбольные корзины были из-под персиков' },

    { cat: 'xmas',
      a: { e: '🎁', t: 'Волхвы приносят дары Младенцу', y: 'Мф. 2:1–11', ref: true },
      b: { e: '🐑', t: 'Пастухи приходят к Младенцу', y: 'Лк. 2:8–16', ref: true },
      ans: 2, diff: 'Сколько прошло между ними – Писание не уточняет',
      note: 'Пастухи нашли Младенца в яслях той же ночью, а волхвы пришли уже в дом (Мф. 2:11)' },

    { cat: 'bh',
      a: { e: '🌋', t: 'Везувий засыпал пеплом Помпеи', y: '79', v: 79 },
      b: { e: '✝️', t: 'Распятие и Воскресение Иисуса', y: 'ок. 30–33', v: 31 },
      ans: 2, diff: 'Разница – почти 50 лет',
      note: 'Помпеи пролежали под пеплом больше 1600 лет – раскопки начались только в XVIII веке' },

    { cat: 'hist',
      a: { e: '📖', t: 'Вся Библия впервые издана на русском языке', y: '1876', v: 1876 },
      b: { e: '✒️', t: 'Пушкин пишет «Сказку о рыбаке и рыбке»', y: '1833', v: 1833 },
      ans: 2, diff: 'Разница – 43 года',
      note: 'Полная Библия на русском вышла через 39 лет после смерти Пушкина' },

    { cat: 'hist',
      a: { e: '🖨️', t: 'Напечатана Библия Гутенберга', y: 'ок. 1455', v: 1455 },
      b: { e: '⛵', t: 'Колумб доплыл до Америки', y: '1492', v: 1492 },
      ans: 1, diff: 'Разница – почти 40 лет',
      note: 'Первая большая книга, напечатанная в Европе подвижными буквами' },

    { cat: 'hist',
      a: { e: '🏰', t: 'Пётр I основывает Петербург', y: '1703', v: 1703 },
      b: { e: '🌲', t: 'Россия впервые встречает Новый год 1 января', y: '1700', v: 1700 },
      ans: 2, diff: 'Разница – 3 года',
      note: 'Так велел Пётр I. До этого Новый год на Руси встречали 1 сентября' },

    { cat: 'bh',
      a: { e: '👑', t: 'Давид становится царём Израиля', y: 'ок. 1000 до н. э.', v: -1000 },
      b: { e: '🏛️', t: 'Первые Олимпийские игры в Греции', y: '776 до н. э.', v: -776 },
      ans: 1, diff: 'Разница – больше 200 лет',
      note: 'На первых Олимпийских играх был всего один вид спорта – бег' },

    { cat: 'hist',
      a: { e: '📜', t: 'Отмена крепостного права в России', y: '1861', v: 1861 },
      b: { e: '🚇', t: 'Открыто первое в мире метро – в Лондоне', y: '1863', v: 1863 },
      ans: 1, diff: 'Разница – 2 года',
      note: 'Первые поезда метро тянули паровозы' },

    { cat: 'bh',
      a: { e: '🕍', t: 'Соломон строит храм в Иерусалиме', y: 'ок. 960 до н. э.', v: -960 },
      b: { e: '🐺', t: 'Основан город Рим', y: '753 до н. э.', v: -753 },
      ans: 1, diff: 'Разница – около 200 лет',
      note: 'Храм строили 7 лет (3 Цар. 6:38). Год основания Рима – по римскому преданию' },

    { cat: 'xmas',
      a: { e: '💌', t: 'Первая рождественская открытка', y: '1843', v: 1843 },
      b: { e: '🕯️', t: 'Первый адвент-венок со свечами', y: '1839', v: 1839 },
      ans: 2, diff: 'Разница – 4 года',
      note: 'В венке была свеча на каждый день Адвента – дети считали дни до Рождества' },

    { cat: 'bh',
      a: { e: '🏃', t: 'Битва при Марафоне', y: '490 до н. э.', v: -490 },
      b: { e: '⛓️', t: 'Навуходоносор разрушает Иерусалим', y: 'ок. 586 до н. э.', v: -586 },
      ans: 2, diff: 'Разница – почти 100 лет',
      note: 'Вавилоняне сожгли храм и увели народ в плен (4 Цар. 25:8–11). От Марафона – название забега' },

    { cat: 'hist',
      a: { e: '🔥', t: 'Великий пожар Рима при Нероне', y: '64', v: 64 },
      b: { e: '⚔️', t: 'Римляне разрушают храм в Иерусалиме', y: '70', v: 70 },
      ans: 1, diff: 'Разница – 6 лет',
      note: 'В пожаре Нерон обвинил христиан – началось первое гонение на них' },

    { cat: 'hist',
      a: { e: '🌵', t: 'Ацтеки основывают свою столицу', y: '1325', v: 1325 },
      b: { e: '🎓', t: 'В Оксфорде уже учат студентов', y: 'уже в 1096', v: 1096 },
      ans: 2, diff: 'Разница – больше 200 лет',
      note: 'Столицу ацтеков построили на острове посреди озера – сейчас там Мехико' }
  ];

  var N = PAIRS.length;
  var TIMER_SEC = 15;
  var LS_GAME = 'chto-bylo-ranshe-v1';
  var LS_MUTED = 'chto-bylo-ranshe-muted';
  var LS_TABLES = 'advent-tables';
  var TABLE_OPTIONS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }

  // ---------- Состояние ----------
  // game = { screen: 'rules'|'game'|'end', i: -1 (демо) … N-1, phase: 'q'|'reveal', scores: { '<i>': [номера столов] } }
  var state = {
    screen: 'start',
    game: null,
    tables: 6,
    muted: lsGet(LS_MUTED) === '1',
    debug: false,
    timerId: null,
    timerLeft: 0
  };

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $('screen-start'), rules: $('screen-rules'), game: $('screen-game'), end: $('screen-end'),
    chips: $('tables-chips'), btnStart: $('btn-start'), btnNew: $('btn-new'),
    counter: $('counter'), progress: $('progress-fill'), boardMini: $('board-mini'),
    stage: $('stage'), card: $('q-card'), tag: $('q-tag'),
    ev: [$('ev1'), $('ev2')],
    evEmoji: [$('ev1-emoji'), $('ev2-emoji')],
    evText: [$('ev1-text'), $('ev2-text')],
    evYear: [$('ev1-year'), $('ev2-year')],
    vs: $('vs'), timer: $('timer'), timerRing: $('timer-ring'), timerNum: $('timer-num'), btnTimer: $('btn-timer'),
    diff: $('diff'), note: $('note'), marks: $('marks'), marksLabel: $('marks-label'),
    endTitle: $('end-title'), endBoard: $('end-board'),
    overlay: $('overlay'), overlayBoard: $('overlay-board')
  };

  // Неразрывный пробел перед тире – чтобы строка не начиналась с «–»,
  // и после коротких предлогов/союзов – чтобы они не висели в конце строки
  function nb(s) {
    return String(s)
      .replace(/ –/g, '\u00A0–')
      .replace(/(^|[\s\u00A0«(])(в|во|о|об|к|ко|с|со|у|и|а|на|по|за|до|из|от|не)\s/gi, '$1$2\u00A0');
  }

  function listJoin(arr) {
    if (arr.length < 2) return arr.join('');
    return arr.slice(0, -1).join(', ') + ' и ' + arr[arr.length - 1];
  }

  // ---------- Столы ----------
  function readTables() {
    var n = parseInt(lsGet(LS_TABLES), 10);
    return TABLE_OPTIONS.indexOf(n) >= 0 ? n : 6;
  }

  function renderChips() {
    el.chips.innerHTML = '';
    TABLE_OPTIONS.forEach(function (n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip-btn' + (n === state.tables ? ' on' : '');
      b.textContent = n;
      b.addEventListener('click', function () {
        state.tables = n;
        lsSet(LS_TABLES, String(n));
        renderChips();
      });
      el.chips.appendChild(b);
    });
  }

  // ---------- Очки ----------
  // Очки хранятся по вопросу (вопрос → столы), итог – сумма; повторная отметка не даёт двойных очков
  function totals() {
    var t = [];
    for (var k = 0; k < state.tables; k++) t.push(0);
    var sc = state.game ? state.game.scores : {};
    Object.keys(sc).forEach(function (q) {
      (sc[q] || []).forEach(function (tbl) {
        if (tbl >= 1 && tbl <= state.tables) t[tbl - 1]++;
      });
    });
    return t;
  }

  function leaders(t) {
    var best = Math.max.apply(null, t);
    if (best <= 0) return [];
    var w = [];
    t.forEach(function (s, k) { if (s === best) w.push(k); });
    return w;
  }

  function marked(i) {
    var sc = state.game.scores[String(i)];
    return sc ? sc : [];
  }

  function toggleTable(tbl) {
    if (state.screen !== 'game' || state.game.phase !== 'reveal' || state.game.i < 0) return;
    if (tbl < 1 || tbl > state.tables) return;
    var key = String(state.game.i);
    var list = (state.game.scores[key] || []).slice();
    var pos = list.indexOf(tbl);
    var on = pos < 0;
    if (on) list.push(tbl); else list.splice(pos, 1);
    list.sort(function (x, y) { return x - y; });
    if (list.length) state.game.scores[key] = list; else delete state.game.scores[key];
    save();
    ensureAudio();
    if (on) beep(880, 0.12, 'triangle', 0.22); else beep(330, 0.1, 'sine', 0.18);
    renderMarks(tbl);
    renderMiniBoard(tbl);
    if (!el.overlay.hidden) renderBigBoard(el.overlayBoard, false);
  }

  // ---------- Табло ----------
  function renderMiniBoard(bumpTbl) {
    var t = totals(), lead = leaders(t);
    el.boardMini.innerHTML = '';
    t.forEach(function (s, k) {
      var d = document.createElement('div');
      d.className = 'team' + (lead.indexOf(k) >= 0 ? ' lead' : '');
      if (bumpTbl === k + 1) d.classList.add('bump');
      var name = document.createElement('span');
      name.className = 'team-name';
      name.textContent = 'стол ' + (k + 1);
      var sc = document.createElement('span');
      sc.className = 'team-score';
      sc.textContent = s;
      d.appendChild(name);
      d.appendChild(sc);
      el.boardMini.appendChild(d);
    });
  }

  // final: сортировка по убыванию и места; иначе – по номеру стола
  function renderBigBoard(box, final) {
    var t = totals(), lead = leaders(t);
    var order = t.map(function (s, k) { return k; });
    if (final) order.sort(function (x, y) { return t[y] - t[x] || x - y; });
    box.innerHTML = '';
    var cols = state.tables <= 6 ? state.tables : Math.ceil(state.tables / 2);
    box.style.setProperty('--cols', cols);
    order.forEach(function (k) {
      var d = document.createElement('div');
      d.className = 'team' + (lead.indexOf(k) >= 0 ? ' winner' : '');
      var name = document.createElement('span');
      name.className = 'team-name';
      name.textContent = 'Стол ' + (k + 1);
      var sc = document.createElement('span');
      sc.className = 'team-score';
      sc.textContent = t[k];
      d.appendChild(name);
      d.appendChild(sc);
      if (final) {
        var place = 1;
        t.forEach(function (s) { if (s > t[k]) place++; });
        var p = document.createElement('span');
        p.className = 'team-place';
        p.textContent = place + ' место';
        d.appendChild(p);
      }
      box.appendChild(d);
    });
    return lead;
  }

  function toggleOverlay(force) {
    var show = typeof force === 'boolean' ? force : el.overlay.hidden;
    if (show && !state.game) return;
    if (show) renderBigBoard(el.overlayBoard, false);
    el.overlay.hidden = !show;
  }

  // ---------- Сохранение ----------
  function save() {
    if (state.game && !state.debug) lsSet(LS_GAME, JSON.stringify(state.game));
  }

  function load() {
    var g = null;
    try { g = JSON.parse(lsGet(LS_GAME) || 'null'); } catch (e) { g = null; }
    if (!g || typeof g.i !== 'number' || g.i < -1 || g.i >= N || !g.scores || typeof g.scores !== 'object') return null;
    if (g.phase !== 'q' && g.phase !== 'reveal') g.phase = 'q';
    if (['rules', 'game', 'end'].indexOf(g.screen) < 0) g.screen = 'rules';
    return g;
  }

  function inProgress(g) {
    return !!g && (g.screen !== 'rules' || g.i >= 0 || Object.keys(g.scores).length > 0);
  }

  // ---------- Экраны ----------
  function showScreen(name) {
    state.screen = name;
    ['start', 'rules', 'game', 'end'].forEach(function (s) {
      el[s].classList.toggle('active', s === name);
    });
    if (state.game && name !== 'start') { state.game.screen = name; save(); }
    if (name !== 'game') stopTimer();
  }

  function updateStart() {
    var g = load();
    var resume = inProgress(g);
    el.btnStart.textContent = resume ? 'Продолжить игру' : 'Начать игру';
    el.btnNew.hidden = !resume;
  }

  function goStart() {
    toggleOverlay(false);
    showScreen('start');
    updateStart();
    renderChips();
  }

  function startOrResume() {
    ensureAudio();
    var g = load();
    if (!inProgress(g)) { newGame(); return; }
    state.game = g;
    if (g.screen === 'end') goEnd();
    else if (g.screen === 'game') goGame(g.i, g.phase, 'fwd');
    else showScreen('rules');
  }

  function newGame() {
    state.game = { screen: 'rules', i: -1, phase: 'q', scores: {} };
    save();
    showScreen('rules');
  }

  function goGame(i, phase, dir) {
    var g = state.game;
    g.i = i;
    g.phase = phase || 'q';
    showScreen('game');
    save();
    render(dir);
  }

  function goEnd() {
    toggleOverlay(false);
    showScreen('end');
    var lead = renderBigBoard(el.endBoard, true);
    var names = lead.map(function (k) { return k + 1; });
    if (lead.length === 1) el.endTitle.textContent = 'Победил стол ' + names[0] + '!';
    else if (lead.length > 1) el.endTitle.textContent = 'Ничья: столы ' + listJoin(names) + '!';
    else el.endTitle.textContent = 'Итоги';
    fanfare();
  }

  // ---------- Вопрос ----------
  function current() { return state.game.i < 0 ? DEMO : PAIRS[state.game.i]; }

  function render(dir) {
    var g = state.game, p = current(), demo = g.i < 0;
    stopTimer();
    el.game.classList.toggle('is-demo', demo);
    el.game.setAttribute('data-phase', g.phase);

    var cat = CATS[p.cat];
    el.tag.textContent = cat.name;
    el.tag.style.setProperty('--c', cat.color);

    [p.a, p.b].forEach(function (ev, k) {
      el.evEmoji[k].textContent = ev.e;
      el.evText[k].textContent = nb(ev.t);
      el.evYear[k].textContent = nb(ev.y);
      el.evYear[k].classList.toggle('ref', !!ev.ref);
    });
    el.diff.textContent = nb(p.diff);
    el.note.textContent = nb(p.note);

    if (demo) {
      el.counter.innerHTML = '<span class="demo">Пробный вопрос</span> · не в счёт';
      el.progress.style.width = '0%';
    } else {
      el.counter.innerHTML = 'Вопрос <b>' + (g.i + 1) + '</b> из ' + N;
      el.progress.style.width = ((g.i + 1) / N * 100) + '%';
    }
    updateNextLabel();
    renderMiniBoard();
    renderReveal(false);

    el.card.classList.remove('enter', 'enter-back');
    void el.card.offsetWidth;
    if (dir) el.card.classList.add(dir === 'back' ? 'enter-back' : 'enter');
    fit();
  }

  function updateNextLabel() {
    var g = state.game;
    var label = g.i < 0 ? 'Начинаем игру!' : (g.i === N - 1 ? 'Итоги' : 'Дальше');
    $('btn-next').innerHTML = label + ' <kbd>Space</kbd>';
  }

  function renderReveal(animate) {
    var g = state.game, p = current(), on = g.phase === 'reveal';
    el.game.setAttribute('data-phase', g.phase);
    el.ev.forEach(function (box, k) {
      var isWin = on && p.ans === k + 1;
      box.classList.toggle('win', isWin);
      box.classList.toggle('lose', on && !isWin);
    });
    if (on) renderMarks();
    if (animate) fit();
    if (animate) {
      // Перезапуск анимаций года и подписи
      [el.evYear[0], el.evYear[1], el.diff.parentNode].forEach(function (n) {
        n.style.animation = 'none';
        void n.offsetWidth;
        n.style.animation = '';
      });
    }
  }

  function renderMarks(popTbl) {
    var list = marked(state.game.i);
    var compact = state.tables > 8;
    el.marks.classList.toggle('compact', compact);
    el.marksLabel.textContent = compact ? 'Угадали столы:' : 'Угадали:';
    el.marks.innerHTML = '';
    for (var k = 1; k <= state.tables; k++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mark-btn' + (list.indexOf(k) >= 0 ? ' on' : '');
      if (popTbl === k) b.classList.add('pop');
      b.textContent = compact ? String(k) : 'Стол ' + k;
      b.title = 'Клавиша ' + (k === 10 ? '0' : k <= 9 ? k : '–');
      b.dataset.t = k;
      el.marks.appendChild(b);
    }
  }

  function reveal() {
    if (state.screen !== 'game' || state.game.phase !== 'q') return;
    stopTimer();
    state.game.phase = 'reveal';
    save();
    renderReveal(true);
    ensureAudio();
    chime();
  }

  // Подбираем масштаб, при котором карточка целиком помещается в сцену
  function fit() {
    if (state.screen !== 'game') return;
    var w = window.innerWidth, h = window.innerHeight;
    var k = Math.min(w / 1600, h / 900);
    var size = Math.max(Math.min(78 * k, 110), 20);
    var avail = el.stage.clientHeight - 8;
    var availW = el.stage.clientWidth;
    el.card.style.setProperty('--fs', size + 'px');
    var guard = 0;
    while (size > 14 && (el.card.scrollHeight > avail || el.card.scrollWidth > availW + 1) && guard++ < 200) {
      size -= 1;
      el.card.style.setProperty('--fs', size + 'px');
    }
  }

  // ---------- Навигация ----------
  function next() {
    if (!el.overlay.hidden) { toggleOverlay(false); return; }
    if (state.screen === 'start') { startOrResume(); return; }
    if (state.screen === 'rules') { goGame(-1, 'q', 'fwd'); return; }
    if (state.screen === 'end') return;
    var g = state.game;
    if (g.phase === 'q') { reveal(); return; }
    if (g.i < N - 1) goGame(g.i + 1, 'q', 'fwd');
    else goEnd();
  }

  function prev() {
    if (!el.overlay.hidden) { toggleOverlay(false); return; }
    var g = state.game;
    if (!g) return;
    if (state.screen === 'end') { goGame(N - 1, 'reveal', 'back'); return; }
    if (state.screen === 'rules') { goStart(); return; }
    if (state.screen !== 'game') return;
    if (g.phase === 'reveal') {
      g.phase = 'q';
      save();
      renderReveal(false);
      fit();
      return;
    }
    if (g.i >= 0) goGame(g.i - 1, 'reveal', 'back');
    else showScreen('rules');
  }

  // ---------- Таймер ----------
  var RING_LEN = 2 * Math.PI * 52;

  function setTimerBtn(running) {
    el.btnTimer.innerHTML = running ? '⏹ Стоп <kbd>T</kbd>' : '⏱ Таймер ' + TIMER_SEC + ' с <kbd>T</kbd>';
  }

  function toggleTimer() {
    if (state.screen !== 'game' || state.game.phase !== 'q') return;
    if (state.timerId) { stopTimer(); return; }
    ensureAudio();
    setTimerBtn(true);
    state.timerLeft = TIMER_SEC;
    el.vs.classList.add('timing');
    el.timer.hidden = false;
    el.timer.classList.remove('warn', 'done');
    el.timerRing.style.transition = 'none';
    el.timerRing.style.strokeDashoffset = '0';
    void el.timerRing.getBoundingClientRect();
    el.timerRing.style.transition = '';
    el.timerNum.textContent = TIMER_SEC;
    beep(660, 0.1, 'sine', 0.25);
    state.timerId = setInterval(tick, 1000);
  }

  function tick() {
    state.timerLeft--;
    var left = state.timerLeft;
    el.timerRing.style.strokeDashoffset = String(RING_LEN * (1 - left / TIMER_SEC));
    if (left > 0) {
      el.timerNum.textContent = left;
      if (left <= 5) { el.timer.classList.add('warn'); beep(880, 0.08, 'sine', 0.22); }
    } else {
      clearInterval(state.timerId);
      state.timerId = null;
      setTimerBtn(false);
      el.timer.classList.remove('warn');
      el.timer.classList.add('done');
      el.timerNum.textContent = 'Время!';
      beep(523, 0.18, 'square', 0.18);
      beep(392, 0.45, 'square', 0.18, 0.2);
    }
  }

  function stopTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
    setTimerBtn(false);
    el.timer.hidden = true;
    el.timer.classList.remove('warn', 'done');
    el.vs.classList.remove('timing');
  }

  // ---------- Звук (Web Audio, без файлов) ----------
  var audio = null;
  function ensureAudio() {
    if (audio) { if (audio.state === 'suspended') audio.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { audio = new AC(); } catch (e) { audio = null; }
  }

  function beep(freq, dur, type, vol, delay) {
    if (state.muted || !audio) return;
    var t0 = audio.currentTime + (delay || 0);
    var osc = audio.createOscillator();
    var g = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // Колокольчик при раскрытии ответа
  function chime() {
    [783.99, 987.77, 1174.66, 1567.98].forEach(function (f, i) { beep(f, 0.5, 'triangle', 0.16, i * 0.08); });
  }

  function fanfare() {
    if (state.muted || !audio) return;
    [523.25, 659.25, 783.99].forEach(function (f, i) { beep(f, 0.14, 'square', 0.12, i * 0.09); });
    [1046.5, 1318.5, 1568].forEach(function (f) { beep(f, 0.8, 'triangle', 0.14, 0.3); });
  }

  function toggleMute() {
    state.muted = !state.muted;
    document.body.classList.toggle('muted', state.muted);
    lsSet(LS_MUTED, state.muted ? '1' : '0');
    if (!state.muted) { ensureAudio(); beep(660, 0.1, 'sine', 0.25); }
  }

  // ---------- Полный экран ----------
  function toggleFullscreen() {
    var d = document;
    try {
      if (!d.fullscreenElement && !d.webkitFullscreenElement) {
        var r = d.documentElement;
        (r.requestFullscreen || r.webkitRequestFullscreen).call(r);
      } else {
        (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      }
    } catch (e) { /* ignore */ }
  }

  // ---------- Снег и звёзды ----------
  function initSnow(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var flakes = [], stars = [], W = 0, H = 0, dpr = 1;

    function rnd(a, b) { return a + Math.random() * (b - a); }

    function setup() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var nF = Math.min(Math.round(W * H / 11000), 180);
      flakes = [];
      for (var i = 0; i < nF; i++) {
        var r = rnd(0.7, 2.8);
        flakes.push({ x: rnd(0, W), y: rnd(0, H), r: r, vy: 0.25 + r * 0.28, ph: rnd(0, 6.28), sw: rnd(0.3, 1.1), a: rnd(0.25, 0.8) });
      }
      var nS = Math.min(Math.round(W * H / 40000), 50);
      stars = [];
      for (var j = 0; j < nS; j++) {
        stars.push({ x: rnd(0, W), y: rnd(0, H * 0.7), r: rnd(0.8, 2.2), ph: rnd(0, 6.28), sp: rnd(0.6, 1.8), big: Math.random() < 0.18 });
      }
    }

    function drawStar(s, t) {
      var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      ctx.globalAlpha = tw * 0.75;
      ctx.fillStyle = '#E9C46A';
      if (s.big) {
        var L = s.r * 3.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - L);
        ctx.quadraticCurveTo(s.x, s.y, s.x + L, s.y);
        ctx.quadraticCurveTo(s.x, s.y, s.x, s.y + L);
        ctx.quadraticCurveTo(s.x, s.y, s.x - L, s.y);
        ctx.quadraticCurveTo(s.x, s.y, s.x, s.y - L);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 0.7, 0, 6.283);
        ctx.fill();
      }
    }

    function frame(ms) {
      var t = ms / 1000;
      ctx.clearRect(0, 0, W, H);
      stars.forEach(function (s) { drawStar(s, t); });
      ctx.fillStyle = '#FFFFFF';
      flakes.forEach(function (f) {
        if (!reduce) {
          f.y += f.vy;
          f.x += Math.sin(t * f.sw + f.ph) * 0.35;
          if (f.y > H + 4) { f.y = -4; f.x = rnd(0, W); }
          if (f.x > W + 4) f.x = -4; else if (f.x < -4) f.x = W + 4;
        }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(frame);
    }

    setup();
    window.addEventListener('resize', function () { setup(); if (reduce) frame(0); });
    requestAnimationFrame(frame);
  }

  // ---------- События ----------
  el.btnStart.addEventListener('click', startOrResume);
  el.btnNew.addEventListener('click', function () {
    if (confirm('Начать новую игру? Текущий счёт будет сброшен.')) { lsDel(LS_GAME); ensureAudio(); newGame(); }
  });
  $('btn-rules-go').addEventListener('click', next);
  $('btn-rules-back').addEventListener('click', prev);
  $('btn-reveal').addEventListener('click', reveal);
  $('btn-next').addEventListener('click', next);
  $('btn-prev').addEventListener('click', prev);
  el.btnTimer.addEventListener('click', toggleTimer);
  el.timer.addEventListener('click', toggleTimer);
  $('btn-board').addEventListener('click', function () { toggleOverlay(); });
  $('btn-sound').addEventListener('click', toggleMute);
  $('btn-fs').addEventListener('click', toggleFullscreen);
  $('btn-home').addEventListener('click', goStart);
  $('btn-back').addEventListener('click', prev);
  $('btn-tostart').addEventListener('click', goStart);
  el.overlay.addEventListener('click', function () { toggleOverlay(false); });
  el.marks.addEventListener('click', function (e) {
    var b = e.target.closest('.mark-btn');
    if (b) toggleTable(Number(b.dataset.t));
  });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    var handled = true;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') {
      next();
    } else if (k === 'ArrowLeft' || k === 'PageUp') {
      prev();
    } else if (/^[0-9]$/.test(k)) {
      toggleTable(k === '0' ? 10 : Number(k));
    } else if (k === 'f' || k === 'F' || k === 'а' || k === 'А') {
      toggleFullscreen();
    } else if (k === 't' || k === 'T' || k === 'е' || k === 'Е') {
      toggleTimer();
    } else if (k === 'm' || k === 'M' || k === 'ь' || k === 'Ь') {
      toggleMute();
    } else if (k === 's' || k === 'S' || k === 'ы' || k === 'Ы') {
      toggleOverlay();
    } else if (k === 'Escape') {
      if (!el.overlay.hidden) toggleOverlay(false);
      else if (state.timerId) stopTimer();
      else handled = false;
    } else {
      handled = false;
    }
    if (handled) {
      e.preventDefault();
      // Убираем фокус с кнопки, чтобы пробел не «кликал» её повторно
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
  });

  var resizeRaf = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(fit);
  });

  // ---------- Отладочный хеш ----------
  // #debug=start|rules|game|end&q=0..20 (0 – пробный)&phase=q|reveal&tables=N&fake=1&tie=1&board=1&timer=1
  function applyDebug() {
    var m = /debug=([a-z]+)/.exec(location.hash);
    if (!m) return false;
    var params = {};
    location.hash.replace(/^#/, '').split('&').forEach(function (kv) {
      var p = kv.split('=');
      params[p[0]] = p[1] === undefined ? '1' : decodeURIComponent(p[1]);
    });
    state.debug = true;
    var tbl = parseInt(params.tables, 10);
    if (TABLE_OPTIONS.indexOf(tbl) >= 0) state.tables = tbl;
    var q = Math.max(0, Math.min(N, parseInt(params.q, 10) || 0));
    var g = { screen: 'game', i: q - 1, phase: params.phase === 'reveal' ? 'reveal' : 'q', scores: {} };
    if (params.fake) {
      var last = params.debug === 'end' ? N : q;
      for (var i = 0; i < last; i++) {
        var list = [];
        for (var t = 1; t <= state.tables; t++) if ((i * 7 + t * 3) % (t + 3) < 3) list.push(t);
        if (list.length) g.scores[String(i)] = list;
      }
    }
    if (params.tie) {
      // два стола-лидера с одинаковым счётом
      g.scores = {};
      for (var j = 0; j < N; j++) g.scores[String(j)] = j % 2 ? [2, 5] : [2, 5, 1];
      g.scores['1'] = [2, 5];
    }
    state.game = g;
    if (params.debug === 'start') { goStart(); return true; }
    if (params.debug === 'rules') { showScreen('rules'); return true; }
    if (params.debug === 'end') { goEnd(); return true; }
    goGame(g.i, g.phase);
    if (params.timer) {
      toggleTimer();
      var n = parseInt(params.timer, 10);
      for (var s = 0; s < n && n > 1; s++) tick();
    }
    if (params.board) toggleOverlay(true);
    return true;
  }

  // ---------- Инициализация ----------
  initSnow($('snow'));
  state.tables = readTables();
  document.body.classList.toggle('muted', state.muted);
  if (!applyDebug()) { renderChips(); updateStart(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.__chtoBylo = { state: state, PAIRS: PAIRS, DEMO: DEMO, fit: fit, totals: totals };
})();
