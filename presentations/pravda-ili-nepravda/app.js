/* «Правда или неправда?» – игра на проектор для церковного вечера «Адвент» (столы = команды).
 * Стол поднимает ЛОЖКУ – правда, САЛФЕТКУ – неправда.
 * Vanilla JS, без сборки и без fetch – работает и через file://, и на GitHub Pages.
 */
(function () {
  'use strict';

  // ---------- Категории ----------
  var CATS = {
    bible:   { name: 'Библия',             ico: '📖', color: '#D4A843' },
    nature:  { name: 'Природа и животные', ico: '🐾', color: '#5BA88C' },
    xmas:    { name: 'Зима и Рождество',   ico: '❄️', color: '#5B8CA8' },
    history: { name: 'История',            ico: '📜', color: '#D9827A' },
    body:    { name: 'Тело человека',      ico: '💪', color: '#B9A6E0' }
  };

  // ---------- Утверждения ----------
  // a: true – правда (ложка), false – неправда (салфетка)
  // Библейские тексты сверены с data/synodal.json (Синодальный перевод)
  var DEMO = {
    cat: 'nature', a: false,
    s: 'Пингвины живут на Северном полюсе',
    e: 'Почти все пингвины живут в Южном полушарии – от Антарктиды до Африки, Австралии и Южной Америки. На Севере живут белые медведи, так что пингвинов они не встречают.'
  };

  var ITEMS = [
    { cat: 'nature', a: false,
      s: 'Страус от страха прячет голову в песок',
      e: 'При опасности страус убегает – до 70 км/ч – или ложится, прижав шею к земле. А голову к земле он опускает, чтобы переворачивать яйца в гнезде.' },
    { cat: 'bible', a: false,
      s: 'Ноев ковчег построил царь Соломон',
      e: 'Ковчег построил Ной: «И сделал Ной все: как повелел ему Бог, так он и сделал». А Соломон построил храм в Иерусалиме.',
      ref: 'Быт. 6:14, 22 · 3 Цар. 6:14' },
    { cat: 'nature', a: true,
      s: 'У осьминога три сердца',
      e: 'Два сердца гонят кровь через жабры, третье – по всему телу. А кровь у осьминога голубая!' },
    { cat: 'bible', a: false,
      s: 'Иисус родился в Назарете',
      e: 'Иосиф и Мария пришли из Назарета в Вифлеем – там Иисус и родился. А вырос Он в Назарете.',
      ref: 'Лк. 2:4–7 · Мф. 2:1, 23' },
    { cat: 'xmas', a: true,
      s: 'В Австралии Рождество празднуют летом',
      e: 'Австралия – в Южном полушарии, и декабрь там – разгар лета. Рождество часто встречают на пляже.' },
    { cat: 'body', a: false,
      s: 'У взрослого человека больше костей, чем у младенца',
      e: 'Наоборот! У новорождённого около 300 косточек. С возрастом многие из них срастаются – у взрослого их 206.' },
    { cat: 'bible', a: true,
      s: 'В Библии есть книга, названная именем женщины',
      e: 'Даже две: книга Руфь и книга Есфирь.',
      ref: 'Книга Руфь · Книга Есфирь' },
    { cat: 'body', a: false,
      s: 'Проглоченная жвачка остаётся в желудке на 7 лет',
      e: 'Жвачка не переваривается, но и не застревает – через несколько дней она выходит из организма. Но глотать её всё равно не стоит!' },
    { cat: 'xmas', a: true,
      s: 'У белого медведя чёрная кожа',
      e: 'Под густым мехом кожа чёрная – она лучше впитывает тепло. А сами волоски не белые, а прозрачные.' },
    { cat: 'bible', a: true,
      s: 'Иона был во чреве кита три дня и три ночи',
      e: '«И повелел Господь большому киту поглотить Иону; и был Иона во чреве этого кита три дня и три ночи».',
      ref: 'Ион. 2:1' },
    { cat: 'history', a: false,
      s: 'Викинги ходили в бой в шлемах с рогами',
      e: 'Ни одного рогатого боевого шлема викингов археологи не нашли. Рога придумали художники и театральные костюмеры XIX века.' },
    { cat: 'xmas', a: true,
      s: 'У северных оленей рога растут и у самок',
      e: 'Северный олень – единственный олень, у которого рога бывают и у самцов, и у самок.' },
    { cat: 'bible', a: false,
      s: 'В Евангелии сказано, что волхвов было трое',
      e: 'Сколько было волхвов, Библия не говорит. Три – это число даров: золото, ладан и смирна.',
      ref: 'Мф. 2:1–11' },
    { cat: 'body', a: true,
      s: 'Сердце человека за сутки бьётся около 100 тысяч раз',
      e: '70 ударов в минуту – это около 100 тысяч ударов в сутки. И так всю жизнь, без выходных!' },
    { cat: 'nature', a: false,
      s: 'Тюльпаны родом из Голландии',
      e: 'Дикие тюльпаны родом из гор Средней Азии – например, Тянь-Шаня и Памира. В Голландию их привезли из Турции в XVI веке.' },
    { cat: 'bible', a: true,
      s: 'Мафусал (Мафусаил) прожил 969 лет',
      e: '«Всех же дней Мафусала было девятьсот шестьдесят девять лет; и он умер». Это самая долгая жизнь, названная в Библии.',
      ref: 'Быт. 5:27' },
    { cat: 'history', a: false,
      s: 'Великую Китайскую стену видно с Луны',
      e: 'Стена очень длинная, но узкая – всего несколько метров. С Луны её не разглядеть, а с орбиты её почти не видно без приборов.' },
    { cat: 'history', a: true,
      s: 'Первой большой книгой, которую напечатал Гутенберг, была Библия',
      e: 'Около 1455 года Иоганн Гутенберг напечатал Библию – её так и называют «Библия Гутенберга». До наших дней дожило около 50 экземпляров.' },
    { cat: 'nature', a: false,
      s: 'Молния никогда не бьёт дважды в одно место',
      e: 'Ещё как бьёт! В небоскрёб Эмпайр-стейт-билдинг в Нью-Йорке молния попадает примерно 20 раз в год.' },
    { cat: 'bible', a: true,
      s: 'Волхвы нашли Младенца Иисуса в доме',
      e: 'Да: волхвы вошли в дом и увидели Младенца с Марией. А пастухи в ночь Рождества нашли Его в яслях.',
      ref: 'Мф. 2:11 · Лк. 2:16' }
  ];

  var N = ITEMS.length;
  var LS_GAME = 'pravda-ili-nepravda-game';
  var LS_MUTED = 'pravda-ili-nepravda-muted';
  var LS_TABLES = 'advent-tables';
  var TIMER_SEC = 10;

  // ---------- Хранилище (с защитой от приватного режима) ----------
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }

  // ---------- Состояние ----------
  // game = { pos: 'rules' | 'demo' | 'intro' | 0..N-1 | 'end', marks: { '<idx>': [номера столов] } }
  var state = {
    screen: 'start',
    phase: 'q',            // q | count | count-final | up | reveal
    game: null,
    tables: 6,
    muted: lsGet(LS_MUTED) === '1',
    debug: false,
    boardOpen: false,
    timers: [],
    timerId: null,
    timerLeft: 0
  };

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $('screen-start'), rules: $('screen-rules'), intro: $('screen-intro'),
    game: $('screen-game'), end: $('screen-end'),
    tablesChips: $('tables-chips'), btnStart: $('btn-start'), btnNew: $('btn-new'),
    introSub: $('intro-sub'),
    counter: $('counter'), progress: $('progress-fill'), board: $('board'),
    stage: $('stage'), card: $('q-card'), cat: $('q-cat'), text: $('q-text'),
    verdict: $('verdict'), verdictPic: $('verdict-pic'), verdictWord: $('verdict-word'),
    explain: $('explain'), ref: $('ref'),
    tablesBtns: $('tables-btns'), tablesRow: $('tables-row'),
    timer: $('timer'), timerRing: $('timer-ring'), timerNum: $('timer-num'), btnTimer: $('btn-timer'),
    countdown: $('countdown'), cdNum: $('cd-num'), cdRing: $('cd-ring'),
    overlay: $('overlay-board'), obTitle: $('ob-title'), obBoard: $('ob-board'),
    endTitle: $('end-title'), endBoard: $('end-board')
  };

  var CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NAPKIN = '<svg class="napkin-ico" aria-hidden="true"><use href="#napkin"/></svg>';

  // Неразрывный пробел перед тире – чтобы строка не начиналась с «–»
  function nb(s) { return s.replace(/ –/g, ' –'); }

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  function listJoin(nums) {
    if (nums.length <= 1) return nums.join('');
    return nums.slice(0, -1).join(', ') + ' и ' + nums[nums.length - 1];
  }

  // ---------- Сохранение ----------
  function save() {
    if (state.debug || !state.game) return;
    lsSet(LS_GAME, JSON.stringify(state.game));
  }

  function load() {
    var g = null;
    try { g = JSON.parse(lsGet(LS_GAME) || 'null'); } catch (e) { g = null; }
    if (!g || typeof g.marks !== 'object' || g.marks === null) return null;
    var okPos = g.pos === 'rules' || g.pos === 'demo' || g.pos === 'intro' || g.pos === 'end' ||
      (typeof g.pos === 'number' && g.pos >= 0 && g.pos < N);
    if (!okPos) return null;
    return g;
  }

  function setPos(pos) {
    state.game.pos = pos;
    save();
  }

  // ---------- Очки ----------
  // Очки хранятся по вопросу: marks[idx] = [столы]. Итог – сумма, поэтому возврат назад не удваивает счёт.
  function scores() {
    var s = [];
    for (var t = 1; t <= state.tables; t++) s[t] = 0;
    if (!state.game) return s;
    Object.keys(state.game.marks).forEach(function (k) {
      var idx = Number(k);
      if (!(idx >= 0 && idx < N)) return;
      (state.game.marks[k] || []).forEach(function (t) { if (t >= 1 && t <= state.tables) s[t]++; });
    });
    return s;
  }

  function leaders(s) {
    var best = 0, w = [];
    for (var t = 1; t <= state.tables; t++) best = Math.max(best, s[t]);
    if (best === 0) return [];
    for (var j = 1; j <= state.tables; j++) if (s[j] === best) w.push(j);
    return w;
  }

  function isMarked(idx, t) {
    var m = state.game.marks[idx];
    return !!m && m.indexOf(t) >= 0;
  }

  function toggleTable(t) {
    if (state.screen !== 'game' || state.phase !== 'reveal') return;
    var pos = state.game.pos;
    if (typeof pos !== 'number' || t < 1 || t > state.tables) return;
    var m = state.game.marks[pos] || [];
    var i = m.indexOf(t);
    if (i >= 0) m.splice(i, 1);
    else { m.push(t); m.sort(function (a, b) { return a - b; }); beep(880, 0.09, 'sine', 0.2); beep(1320, 0.12, 'sine', 0.16, 0.06); }
    if (m.length) state.game.marks[pos] = m; else delete state.game.marks[pos];
    save();
    renderTableBtns(t);
    renderMiniBoard(t);
    if (state.boardOpen) renderOverlayBoard();
  }

  // ---------- Табло ----------
  var lastScores = [];

  function renderMiniBoard(bumpT) {
    var s = scores(), w = leaders(s);
    el.board.innerHTML = '';
    for (var t = 1; t <= state.tables; t++) {
      var d = document.createElement('span');
      d.className = 'mt';
      if (w.indexOf(t) >= 0) d.classList.add('lead');
      if (t === bumpT && s[t] !== lastScores[t]) d.classList.add('bump');
      d.innerHTML = '<i>' + t + '</i><b>' + s[t] + '</b>';
      el.board.appendChild(d);
    }
    lastScores = s;
  }

  function renderBigBoard(box, sorted) {
    var s = scores(), w = leaders(s);
    var order = [];
    for (var t = 1; t <= state.tables; t++) order.push(t);
    if (sorted) order.sort(function (a, b) { return s[b] - s[a] || a - b; });
    box.innerHTML = '';
    box.classList.toggle('many', state.tables > 6);
    order.forEach(function (t, i) {
      var d = document.createElement('div');
      d.className = 'team';
      if (w.indexOf(t) >= 0) d.classList.add('winner');
      d.style.animationDelay = sorted ? (i * 0.06) + 's' : '0s';
      d.innerHTML = '<span class="team-name">Стол ' + t + '</span>' +
        '<span class="team-score">' + s[t] + '</span>' +
        '<span class="team-of">' + plural(s[t], 'очко', 'очка', 'очков') + '</span>';
      box.appendChild(d);
    });
    return w;
  }

  function renderOverlayBoard() {
    var pos = state.game ? state.game.pos : null;
    var done = 0;
    if (pos === 'end') done = N;
    else if (typeof pos === 'number') done = pos + (state.phase === 'reveal' ? 1 : 0);
    el.obTitle.textContent = done ? 'После ' + done + ' из ' + N : 'Счёт по столам';
    renderBigBoard(el.obBoard, false);
  }

  function toggleBoard(force) {
    if (!state.game) return;
    var open = typeof force === 'boolean' ? force : !state.boardOpen;
    state.boardOpen = open;
    if (open) renderOverlayBoard();
    el.overlay.hidden = !open;
  }

  // ---------- Выбор количества столов ----------
  function renderTablesChips() {
    el.tablesChips.innerHTML = '';
    for (var n = 2; n <= 12; n++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip-btn' + (n === state.tables ? ' on' : '');
      b.textContent = n;
      b.dataset.n = n;
      el.tablesChips.appendChild(b);
    }
  }

  // ---------- Экраны ----------
  function showScreen(name) {
    state.screen = name;
    ['start', 'rules', 'intro', 'game', 'end'].forEach(function (s) {
      el[s].classList.toggle('active', s === name);
    });
  }

  function updateStart() {
    var g = load();
    el.btnStart.textContent = g ? 'Продолжить игру' : 'Начать игру';
    el.btnNew.hidden = !g;
  }

  function goStart() {
    cancelCountdown();
    stopTimer();
    toggleBoard(false);
    showScreen('start');
    renderTablesChips();
    updateStart();
  }

  function startOrResume() {
    ensureAudio();
    var g = load();
    if (!g) { newGame(); return; }
    state.game = g;
    var pos = g.pos;
    if (pos === 'rules') goRules();
    else if (pos === 'demo') goQ('demo', 'q');
    else if (pos === 'intro') goIntro();
    else if (pos === 'end') goEnd();
    else goQ(pos, g.marks[pos] ? 'reveal' : 'q');
  }

  function newGame() {
    state.game = { pos: 'rules', marks: {} };
    save();
    goRules();
  }

  function goRules() {
    cancelCountdown();
    stopTimer();
    setPos('rules');
    showScreen('rules');
  }

  function goIntro() {
    cancelCountdown();
    stopTimer();
    setPos('intro');
    el.introSub.textContent = nb(N + ' ' + plural(N, 'утверждение', 'утверждения', 'утверждений') + ' · за верный ответ – +1 столу');
    showScreen('intro');
  }

  function goEnd() {
    cancelCountdown();
    stopTimer();
    setPos('end');
    var w = renderBigBoard(el.endBoard, true);
    if (w.length === 1) el.endTitle.textContent = 'Победил стол ' + w[0] + '!';
    else if (w.length > 1) el.endTitle.textContent = 'Ничья: столы ' + listJoin(w) + '!';
    else el.endTitle.textContent = 'Итоги';
    showScreen('end');
    fanfare();
  }

  // ---------- Вопрос ----------
  function current() {
    var pos = state.game.pos;
    return pos === 'demo' ? DEMO : ITEMS[pos];
  }

  function setPhase(p) {
    state.phase = p;
    el.game.setAttribute('data-phase', p === 'count-final' ? 'count' : p);
  }

  function goQ(pos, phase, dir) {
    cancelCountdown();
    stopTimer();
    setPos(pos);
    showScreen('game');
    setPhase(phase || 'q');
    render(dir);
  }

  function render(dir) {
    var pos = state.game.pos, demo = pos === 'demo';
    var item = current(), cat = CATS[item.cat];
    el.game.setAttribute('data-demo', demo ? '1' : '0');

    el.cat.innerHTML = '<span class="q-cat-ico" aria-hidden="true">' + cat.ico + '</span>' + cat.name;
    el.cat.style.setProperty('--c', cat.color);
    el.text.textContent = nb(item.s);

    el.counter.innerHTML = demo
      ? '<b>Пробный вопрос</b>'
      : 'Утверждение <b>' + (pos + 1) + '</b> из ' + N;
    el.progress.style.width = demo ? '0%' : ((pos + 1) / N * 100) + '%';

    renderAnswer();
    renderTableBtns();
    renderMiniBoard();

    el.card.classList.remove('enter', 'enter-back');
    void el.card.offsetWidth;
    if (dir) el.card.classList.add(dir === 'back' ? 'enter-back' : 'enter');
    fit();
  }

  function renderAnswer() {
    var item = current();
    el.verdict.className = 'verdict ' + (item.a ? 'is-true' : 'is-false');
    el.verdictPic.innerHTML = item.a ? '🥄' : NAPKIN;
    el.verdictWord.textContent = item.a ? 'Правда' : 'Неправда';
    el.explain.textContent = nb(item.e);
    el.ref.textContent = item.ref ? '📖 ' + item.ref : '';
    el.ref.hidden = !item.ref;
  }

  function renderTableBtns(popT) {
    var pos = state.game.pos;
    el.tablesBtns.innerHTML = '';
    el.tablesRow.classList.toggle('many', state.tables > 8);
    if (typeof pos !== 'number') return;
    for (var t = 1; t <= state.tables; t++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tbl-btn';
      var on = isMarked(pos, t);
      if (on) b.classList.add('on');
      if (on && t === popT) b.classList.add('pop');
      b.dataset.t = t;
      var key = t <= 9 ? String(t) : (t === 10 ? '0' : '');
      b.title = key ? 'Стол ' + t + ' (клавиша ' + key + ')' : 'Стол ' + t;
      b.innerHTML = '<span class="tbl-check" aria-hidden="true">' + CHECK + '</span>Стол ' + t;
      el.tablesBtns.appendChild(b);
    }
  }

  // Подгонка размера: вся карточка должна поместиться в сцену
  function fit() {
    if (state.screen !== 'game') return;
    var w = window.innerWidth, h = window.innerHeight;
    var reveal = state.phase === 'reveal';
    var max = reveal ? Math.min(w * 0.042, h * 0.075, 84) : Math.min(w * 0.068, h * 0.125, 136);
    var min = 14;
    var size = Math.max(max, min);
    var avail = el.stage.clientHeight - 4;
    var guard = 0;
    el.card.style.fontSize = size + 'px';
    while (size > min && (el.card.scrollHeight > avail || el.text.scrollWidth > el.text.clientWidth + 1) && guard++ < 200) {
      size -= 1;
      el.card.style.fontSize = size + 'px';
    }
  }

  // ---------- Навигация ----------
  function reveal() {
    if (state.screen !== 'game') return;
    cancelCountdown();
    stopTimer();
    setPhase('reveal');
    render();
    el.verdict.classList.add('pop');
    if (current().a) jingleTrue(); else jingleFalse();
  }

  function next() {
    if (state.boardOpen) { toggleBoard(false); return; }
    if (state.screen === 'start') { startOrResume(); return; }
    if (state.screen === 'rules') { goQ('demo', 'q', 'fwd'); return; }
    if (state.screen === 'intro') { goQ(0, 'q', 'fwd'); return; }
    if (state.screen === 'end') { goStart(); return; }
    var pos = state.game.pos;
    if (state.phase === 'q') { startCountdown(); return; }
    if (state.phase === 'count') { finishCountdown(); return; }
    if (state.phase === 'count-final') return;
    if (state.phase === 'up') { reveal(); return; }
    // reveal
    if (pos === 'demo') goIntro();
    else if (pos < N - 1) goQ(pos + 1, 'q', 'fwd');
    else goEnd();
  }

  function prev() {
    if (state.boardOpen) { toggleBoard(false); return; }
    if (state.screen === 'rules') { goStart(); return; }
    if (state.screen === 'intro') { goQ('demo', 'reveal', 'back'); return; }
    if (state.screen === 'end') { goQ(N - 1, 'reveal', 'back'); return; }
    if (state.screen !== 'game') return;
    var pos = state.game.pos;
    if (state.phase !== 'q') { cancelCountdown(); stopTimer(); setPhase('q'); render(); return; }
    if (pos === 'demo') goRules();
    else if (pos === 0) goIntro();
    else goQ(pos - 1, 'reveal', 'back');
  }

  // ---------- Отсчёт 3-2-1 ----------
  var CD_COLORS = ['#5B8CA8', '#5BA88C', '#C75B5B'];

  function startCountdown() {
    if (state.screen !== 'game' || state.phase !== 'q') return;
    ensureAudio();
    stopTimer();
    setPhase('count');
    el.countdown.hidden = false;
    [3, 2, 1].forEach(function (n, i) {
      state.timers.push(setTimeout(function () { cdStep(n, CD_COLORS[i], i); }, i * 1000));
    });
    state.timers.push(setTimeout(finishCountdown, 3000));
  }

  function cdStep(n, color, i) {
    el.countdown.style.setProperty('--c', color);
    el.cdNum.className = 'cd-num';
    el.cdNum.textContent = n;
    el.cdRing.className = 'cd-ring';
    void el.cdNum.offsetWidth;
    el.cdNum.className = 'cd-num pop';
    el.cdRing.className = 'cd-ring go';
    beep(440 + i * 110, 0.16, 'triangle', 0.35);
  }

  function showGoFrame() {
    el.countdown.hidden = false;
    el.countdown.style.setProperty('--c', '#D4A843');
    el.cdNum.className = 'cd-num';
    el.cdNum.innerHTML = '<span class="cd-pics"><span class="cd-spoon">🥄</span>' +
      '<svg class="cd-napkin" aria-hidden="true"><use href="#napkin"/></svg></span>Поднимаем!';
    el.cdRing.className = 'cd-ring';
    void el.cdNum.offsetWidth;
    el.cdNum.className = 'cd-num final';
    el.cdRing.className = 'cd-ring go';
  }

  function finishCountdown() {
    clearTimers();
    showGoFrame();
    fanfare();
    // Чтобы повторное нажатие в эти 1.3 с не перескакивало сразу к ответу
    setPhase('count-final');
    state.timers.push(setTimeout(function () {
      el.countdown.hidden = true;
      setPhase('up');
      fit();
    }, 1300));
  }

  function clearTimers() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
  }

  function cancelCountdown() {
    clearTimers();
    el.countdown.hidden = true;
  }

  // ---------- Таймер 10 сек ----------
  var RING_LEN = 2 * Math.PI * 52;

  function setTimerBtn(running) {
    el.btnTimer.innerHTML = running ? '⏹ Стоп <kbd>T</kbd>' : '⏱ Таймер ' + TIMER_SEC + ' с <kbd>T</kbd>';
  }

  function toggleTimer() {
    if (state.screen !== 'game' || state.phase !== 'q') return;
    if (state.timerId) { stopTimer(); return; }
    ensureAudio();
    setTimerBtn(true);
    state.timerLeft = TIMER_SEC;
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
      if (left <= 3) { el.timer.classList.add('warn'); beep(880, 0.08, 'sine', 0.22); }
    } else {
      clearInterval(state.timerId);
      state.timerId = null;
      setTimerBtn(false);
      el.timer.classList.remove('warn');
      el.timer.classList.add('done');
      el.timerNum.textContent = 'Время!';
      beep(523, 0.18, 'square', 0.18);
      setTimeout(function () { beep(392, 0.4, 'square', 0.18); }, 200);
    }
  }

  function stopTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
    setTimerBtn(false);
    el.timer.hidden = true;
    el.timer.classList.remove('warn', 'done');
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

  function slide(f1, f2, dur, type, vol, delay) {
    if (state.muted || !audio) return;
    var t0 = audio.currentTime + (delay || 0);
    var osc = audio.createOscillator();
    var g = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t0);
    osc.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function fanfare() {
    if (state.muted || !audio) return;
    [523.25, 659.25, 783.99].forEach(function (f, i) { beep(f, 0.12, 'square', 0.12, i * 0.07); });
    [1046.5, 1318.5, 1568].forEach(function (f) { beep(f, 0.5, 'triangle', 0.14, 0.22); });
    slide(200, 1200, 0.25, 'sawtooth', 0.06);
  }

  // «Правда» – звонкое арпеджио вверх
  function jingleTrue() {
    if (state.muted || !audio) return;
    slide(90, 60, 0.18, 'sine', 0.5);  // «бум» штампа
    [659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) { beep(f, 0.22, 'triangle', 0.2, 0.08 + i * 0.09); });
  }

  // «Неправда» – добродушное «уа-уа»
  function jingleFalse() {
    if (state.muted || !audio) return;
    slide(90, 60, 0.18, 'sine', 0.5);
    slide(392, 370, 0.28, 'triangle', 0.22, 0.1);
    slide(349, 330, 0.28, 'triangle', 0.22, 0.42);
    slide(311, 233, 0.6, 'triangle', 0.22, 0.74);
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
  el.tablesChips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip-btn');
    if (!b) return;
    state.tables = Number(b.dataset.n);
    lsSet(LS_TABLES, String(state.tables));
    renderTablesChips();
  });
  $('btn-rules-back').addEventListener('click', prev);
  $('btn-rules-go').addEventListener('click', next);
  $('btn-intro-back').addEventListener('click', prev);
  $('btn-intro-go').addEventListener('click', next);
  $('btn-prev').addEventListener('click', prev);
  $('btn-count').addEventListener('click', startCountdown);
  $('btn-reveal').addEventListener('click', reveal);
  $('btn-next').addEventListener('click', next);
  el.btnTimer.addEventListener('click', toggleTimer);
  el.timer.addEventListener('click', toggleTimer);
  $('btn-board').addEventListener('click', function () { toggleBoard(); });
  el.board.addEventListener('click', function () { toggleBoard(); });
  el.overlay.addEventListener('click', function () { toggleBoard(false); });
  $('btn-sound').addEventListener('click', toggleMute);
  $('btn-fs').addEventListener('click', toggleFullscreen);
  $('btn-home').addEventListener('click', goStart);
  $('btn-back').addEventListener('click', prev);
  $('btn-tostart').addEventListener('click', goStart);
  el.tablesBtns.addEventListener('click', function (e) {
    var b = e.target.closest('.tbl-btn');
    if (b) toggleTable(Number(b.dataset.t));
  });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    var handled = true;
    if (/^[0-9]$/.test(k)) {
      toggleTable(k === '0' ? 10 : Number(k));
    } else if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') {
      next();
    } else if (k === 'ArrowLeft' || k === 'PageUp') {
      prev();
    } else if (k === 's' || k === 'S' || k === 'ы' || k === 'Ы') {
      if (state.screen !== 'start') toggleBoard(); else handled = false;
    } else if (k === 'Escape') {
      if (state.boardOpen) toggleBoard(false);
      else if (state.phase === 'count' || state.phase === 'count-final') prev();
      else if (state.timerId) stopTimer();
      else handled = false;
    } else if (k === 'f' || k === 'F' || k === 'а' || k === 'А') {
      toggleFullscreen();
    } else if (k === 't' || k === 'T' || k === 'е' || k === 'Е') {
      toggleTimer();
    } else if (k === 'm' || k === 'M' || k === 'ь' || k === 'Ь') {
      toggleMute();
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

  // ---------- Отладочный хеш (для скриншотов) ----------
  // #debug=start|rules|demo|intro|game|end & q=3 & phase=q|count|go|up|reveal & tables=8
  // & fill=1 (случайные отметки до текущего вопроса) & marks=1,3,5 (отметки текущего) & board=1 & tie=1
  function applyDebug() {
    var h = location.hash.replace(/^#/, '');
    if (h.indexOf('debug=') < 0) return false;
    var p = {};
    h.split('&').forEach(function (kv) { var a = kv.split('='); p[a[0]] = decodeURIComponent(a[1] || ''); });
    state.debug = true;
    if (p.tables) state.tables = Math.max(2, Math.min(12, Number(p.tables) || 6));
    var q = Math.max(1, Math.min(N, Number(p.q) || 1)) - 1;
    state.game = { pos: 'rules', marks: {} };
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var upto = p.debug === 'end' ? N : q;
    if (p.fill) {
      for (var i = 0; i < upto; i++) {
        var m = [];
        for (var t = 1; t <= state.tables; t++) if (rnd() < 0.55 + (t % 3) * 0.08) m.push(t);
        if (m.length) state.game.marks[i] = m;
      }
    }
    if (p.tie) {
      // выравниваем двух лидеров: даём столам 2 и 5 все вопросы
      for (var j = 0; j < N; j++) {
        var mm = (state.game.marks[j] || []).filter(function (x) { return x !== 2 && x !== 5; });
        mm.push(2, 5);
        state.game.marks[j] = mm.sort(function (a, b) { return a - b; });
      }
    }
    if (p.marks) state.game.marks[q] = p.marks.split(',').map(Number).filter(function (x) { return x >= 1 && x <= state.tables; });
    var d = p.debug;
    if (d === 'start') { goStart(); }
    else if (d === 'rules') goRules();
    else if (d === 'intro') goIntro();
    else if (d === 'end') goEnd();
    else {
      var pos = d === 'demo' ? 'demo' : q;
      var ph = p.phase || 'q';
      if (ph === 'count') { goQ(pos, 'q'); setPhase('count'); el.countdown.hidden = false; el.countdown.style.setProperty('--c', CD_COLORS[0]); el.cdNum.textContent = '3'; }
      else if (ph === 'go') { goQ(pos, 'q'); setPhase('count-final'); showGoFrame(); }
      else if (ph === 'up') goQ(pos, 'up');
      else if (ph === 'reveal') goQ(pos, 'reveal');
      else goQ(pos, 'q');
      if (p.timer) { toggleTimer(); clearInterval(state.timerId); state.timerId = null; el.timerNum.textContent = String(p.timer); el.timerRing.style.strokeDashoffset = String(RING_LEN * (1 - Number(p.timer) / TIMER_SEC)); }
    }
    if (p.board) toggleBoard(true);
    return true;
  }

  // ---------- Инициализация ----------
  (function init() {
    initSnow($('snow'));
    var t = Number(lsGet(LS_TABLES));
    state.tables = t >= 2 && t <= 12 ? t : 6;
    document.body.classList.toggle('muted', state.muted);
    renderTablesChips();
    updateStart();
    if (!applyDebug()) {
      var g = load();
      if (g) state.game = g;
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.__pravda = { state: state, ITEMS: ITEMS, scores: scores, fit: fit, goQ: goQ, goEnd: goEnd };
  })();
})();
