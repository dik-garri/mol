/* «Угадай, что на экране» – игра на проектор для вечера «Адвент» (столы = команды).
 * Фото предмета показывается сильно увеличенным и в 3 этапа отдаляется.
 * Столы пишут догадки на листке; очки: этап 1 – 3, этап 2 – 2, этап 3 – 1.
 * Vanilla JS, без сборки и без fetch – работает и через file://, и на GitHub Pages.
 */
(function () {
  'use strict';

  // ---------- Предметы ----------
  // fx, fy – фокус-точка в % от ширины/высоты фото (куда «смотрит» лупа на этапах 2–4)
  // f1 – своя фокус-точка для самого крупного этапа 1 (если нет – fx, fy)
  // zoom – увеличение на этапах 1, 2, 3, 4; w, h – размер файла (для пропорций рамки)
  // detail – чёткая вставка из оригинала (img/zoom/) для этапа 1: x, y, w, h в % от кадра
  // alt – что ещё засчитать (подсказка ведущему)
  var DEMO = {
    id: 'yabloko', name: 'Яблоко', img: 'img/yabloko.jpg', w: 1600, h: 1451,
    fx: 30, fy: 45, zoom: [10, 5, 2.6, 1.5],
    credit: 'Abhijit Tembhekar, CC BY 2.0'
  };

  var ITEMS = [
    { id: 'mandarin', name: 'Мандарин', alt: 'апельсин – тоже засчитываем', img: 'img/mandarin.jpg', w: 1600, h: 1269,
      fx: 40, fy: 40, zoom: [15, 7, 3.2, 1.6], f1: [40, 40], credit: 'Filo gèn’, CC BY-SA 4.0' },
    { id: 'budilnik', name: 'Будильник', alt: 'засчитываем и «часы»', img: 'img/budilnik.jpg', w: 1600, h: 1200,
      fx: 41, fy: 29, zoom: [15, 7, 3.2, 1.6], f1: [44, 62], credit: 'Lankyrider, CC BY-SA 4.0' },
    { id: 'shar', name: 'Ёлочный шар', alt: 'засчитываем и «ёлочная игрушка»', img: 'img/shar.jpg', w: 1600, h: 1156,
      fx: 47, fy: 33, zoom: [15, 7, 3.2, 1.6], f1: [46, 27], credit: 'Michal Osmenda, CC BY-SA 2.0' },
    { id: 'varezhka', name: 'Варежка', alt: 'засчитываем и «рукавица»', img: 'img/varezhka.jpg', w: 1600, h: 1200,
      fx: 46, fy: 46, zoom: [15, 7, 3.2, 1.6], f1: [46, 46], credit: 'dooneling, CC BY 2.0' },
    { id: 'klyuch', name: 'Ключ', alt: '', img: 'img/klyuch.jpg', w: 1034, h: 1600,
      fx: 41, fy: 79, zoom: [13, 5, 2.6, 1.4], f1: [51, 50], credit: 'Cooper Hewitt, Smithsonian Design Museum, общественное достояние' },
    { id: 'svecha', name: 'Свеча', alt: '', img: 'img/svecha.jpg', w: 1600, h: 1600,
      fx: 36, fy: 58, zoom: [15, 7, 3.2, 1.6], f1: [38, 60],
      detail: { src: 'img/zoom/svecha.jpg', x: 30.007, y: 52.003, w: 16.005, h: 16.005 }, credit: 'Donald Olszewski, CC BY 4.0' },
    { id: 'chaynik', name: 'Чайник', alt: 'засчитываем и «заварник»', img: 'img/chaynik.jpg', w: 1600, h: 1066,
      fx: 43, fy: 40, zoom: [15, 7, 3.2, 1.6], f1: [43, 40], credit: 'George Chernilevsky, общественное достояние' },
    { id: 'snezhinka', name: 'Снежинка', alt: '', img: 'img/snezhinka.jpg', w: 1600, h: 1200,
      fx: 63, fy: 36, zoom: [11, 6, 3, 1.6], f1: [63, 36], credit: 'Alexey Kljatov, CC BY 4.0' },
    { id: 'lampochka', name: 'Лампочка', alt: '', img: 'img/lampochka.jpg', w: 1080, h: 1600,
      fx: 50, fy: 80, zoom: [11, 6, 3, 1.5], f1: [50, 80], credit: 'KMJ (de.wikipedia), CC BY-SA 3.0' },
    { id: 'shishka', name: 'Шишка', alt: 'сосновая шишка', img: 'img/shishka.jpg', w: 1600, h: 1600,
      fx: 36, fy: 56, zoom: [14, 6, 3, 1.5], f1: [36, 56], credit: 'Didier Descouens, CC BY-SA 4.0' },
    { id: 'pryanik', name: 'Пряник', alt: 'засчитываем и «имбирное печенье», «печенье-человечек»', img: 'img/pryanik.jpg', w: 1071, h: 1600,
      fx: 38, fy: 42, zoom: [14, 6, 3, 1.5], f1: [60, 33], credit: 'Gaetan Lee, CC BY 2.0' },
    { id: 'sanki', name: 'Санки', alt: 'засчитываем и «салазки»', img: 'img/sanki.jpg', w: 1600, h: 1066,
      fx: 62, fy: 22, zoom: [15, 7, 3.2, 1.6], f1: [62, 22], credit: 'Iswoar, CC BY-SA 3.0' }
  ];

  var STAGES = 4;                 // этапов отдаления
  var REVEAL = STAGES + 1;        // номер шага «ответ»
  var POINTS = [4, 3, 2, 1];      // очки за этапы 1, 2, 3, 4
  var TIMER_SEC = 20;
  var LS_GAME = 'ugaday-game-v2';  // v2 – 4 этапа (старые сохранения v1 не подходят)
  var LS_TABLES = 'advent-tables';  // общий ключ для всех игр вечера
  var LS_MUTED = 'ugaday-muted';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }

  // ---------- Сценарий: линейный список шагов ----------
  // rules → демо (этапы 1–4 + ответ) → ready → предметы 1..N (этапы 1–4 + ответ) → end
  var STEPS = (function () {
    var s = [{ t: 'rules' }];
    for (var d = 1; d <= REVEAL; d++) s.push({ t: 'item', i: 0, s: d });
    s.push({ t: 'ready' });
    for (var i = 1; i <= ITEMS.length; i++) {
      for (var k = 1; k <= REVEAL; k++) s.push({ t: 'item', i: i, s: k });
    }
    s.push({ t: 'end' });
    return s;
  })();

  function itemAt(i) { return i === 0 ? DEMO : ITEMS[i - 1]; }

  // ---------- Состояние ----------
  // game = { pos: индекс в STEPS, scores: { idПредмета: { номерСтола: очки } } }
  var state = {
    screen: 'start',
    game: null,
    tables: readTables(),
    muted: lsGet(LS_MUTED) === '1',
    debug: false,
    timerId: null,
    timerLeft: 0,
    lastItem: -1
  };

  function readTables() {
    var n = parseInt(lsGet(LS_TABLES), 10);
    return n >= 2 && n <= 12 ? n : 6;
  }

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $('screen-start'), rules: $('screen-rules'), ready: $('screen-ready'),
    game: $('screen-game'), end: $('screen-end'),
    chips: $('tables-chips'), btnStart: $('btn-start'), btnNew: $('btn-new'),
    readySub: $('ready-sub'),
    counter: $('counter'), progress: $('progress-fill'), mini: $('board-mini'),
    stage: $('stage'), frameBox: $('frame-box'), frame: $('frame'), zoomer: $('zoomer'),
    photo: $('photo'), detail: $('detail'), credit: $('credit'),
    indText: $('ind-text'), indRow: $('ind-row'), indicator: $('indicator'),
    side: $('side'), answer: $('answer'), answerAlt: $('answer-alt'), sideDemo: $('side-demo'),
    sideScore: $('side-score'), tablesBox: $('tables'),
    btnNext: $('btn-next'), btnTimer: $('btn-timer'),
    timer: $('timer'), timerRing: $('timer-ring'), timerNum: $('timer-num'),
    endTitle: $('end-title'), endBoard: $('end-board'),
    overlay: $('overlay'), overlayBoard: $('overlay-board'), overlaySub: $('overlay-sub')
  };

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  // Неразрывный пробел перед тире – чтобы строка не начиналась с «–»
  function nb(s) { return String(s).replace(/ –/g, ' –'); }

  function listJoin(arr) {
    if (arr.length < 2) return arr.join('');
    return arr.slice(0, -1).join(', ') + ' и ' + arr[arr.length - 1];
  }

  // ---------- Очки ----------
  function save() { if (state.game && !state.debug) lsSet(LS_GAME, JSON.stringify(state.game)); }

  function load() {
    var g = null;
    try { g = JSON.parse(lsGet(LS_GAME) || 'null'); } catch (e) { g = null; }
    if (!g || typeof g.pos !== 'number' || !g.scores || g.pos < 0 || g.pos >= STEPS.length) return null;
    return g;
  }

  function itemScores(id) {
    var sc = state.game.scores;
    if (!sc[id]) sc[id] = {};
    return sc[id];
  }

  // Итог стола = сумма по предметам (очки хранятся по предмету – без двойного счёта)
  function total(t) {
    var sum = 0, sc = state.game ? state.game.scores : {};
    for (var id in sc) {
      if (Object.prototype.hasOwnProperty.call(sc, id) && sc[id][t]) sum += sc[id][t];
    }
    return sum;
  }

  function hasProgress(g) {
    if (!g) return false;
    if (g.pos > 0) return true;
    for (var id in g.scores) {
      if (Object.prototype.hasOwnProperty.call(g.scores, id) && Object.keys(g.scores[id]).length) return true;
    }
    return false;
  }

  // Щелчок по столу: пусто → 4 → 3 → 2 → 1 → 0 (пусто) → 4 …
  function cycleTable(t) {
    var step = STEPS[state.game.pos];
    if (state.screen !== 'game' || !step || step.s !== REVEAL || step.i === 0) return;
    if (t < 1 || t > state.tables) return;
    var sc = itemScores(itemAt(step.i).id);
    var cur = sc[t] || 0;
    var nxt = cur === 0 ? POINTS[0] : cur - 1;
    if (nxt) sc[t] = nxt; else delete sc[t];
    save();
    if (nxt) beep(392 + nxt * 110, 0.12, 'triangle', 0.25); else beep(220, 0.1, 'sine', 0.18);
    renderTables(t);
    renderMini(t);
    if (!el.overlay.hidden) renderOverlay();
  }

  // ---------- Табло ----------
  function renderMini(flashT) {
    el.mini.innerHTML = '';
    var best = bestScore();
    for (var t = 1; t <= state.tables; t++) {
      var c = document.createElement('span');
      c.className = 'mini-t';
      var v = total(t);
      if (best > 0 && v === best) c.classList.add('lead');
      if (flashT === t) c.classList.add('flash');
      c.innerHTML = '<span class="mini-n">' + t + '</span><span class="mini-s">' + v + '</span>';
      c.title = 'Стол ' + t + ': ' + v;
      el.mini.appendChild(c);
    }
  }

  function bestScore() {
    var best = 0;
    for (var t = 1; t <= state.tables; t++) best = Math.max(best, total(t));
    return best;
  }

  function leaders() {
    var best = bestScore(), w = [];
    if (best <= 0) return w;
    for (var t = 1; t <= state.tables; t++) if (total(t) === best) w.push(t);
    return w;
  }

  function renderBig(box, sorted) {
    box.innerHTML = '';
    var list = [];
    for (var t = 1; t <= state.tables; t++) list.push({ t: t, v: total(t) });
    if (sorted) list.sort(function (a, b) { return b.v - a.v || a.t - b.t; });
    var lead = leaders();
    var n = list.length;
    box.style.setProperty('--cols', n <= 6 ? n : Math.ceil(n / 2));
    list.forEach(function (r) {
      var d = document.createElement('div');
      d.className = 'team';
      if (lead.indexOf(r.t) >= 0) d.classList.add('winner');
      d.innerHTML = '<span class="team-name">Стол ' + r.t + '</span>' +
        '<span class="team-score">' + r.v + '</span>' +
        '<span class="team-of">' + plural(r.v, 'очко', 'очка', 'очков') + '</span>';
      box.appendChild(d);
    });
  }

  function renderOverlay() {
    renderBig(el.overlayBoard, false);
    var step = state.game ? STEPS[state.game.pos] : null;
    var done = 0;
    if (step) {
      if (step.t === 'end') done = ITEMS.length;
      else if (step.t === 'item' && step.i > 0) done = step.s === REVEAL ? step.i : step.i - 1;
    }
    el.overlaySub.textContent = done ? 'После ' + done + ' ' + plural(done, 'предмета', 'предметов', 'предметов') + ' из ' + ITEMS.length : 'Пока без очков';
  }

  function toggleOverlay(force) {
    if (!state.game) return;
    var show = typeof force === 'boolean' ? force : el.overlay.hidden;
    if (show) renderOverlay();
    el.overlay.hidden = !show;
  }

  // ---------- Стартовый экран ----------
  function renderChips() {
    el.chips.innerHTML = '';
    for (var n = 2; n <= 12; n++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip-btn' + (n === state.tables ? ' on' : '');
      b.textContent = n;
      b.dataset.n = n;
      el.chips.appendChild(b);
    }
  }

  function setTables(n) {
    state.tables = n;
    lsSet(LS_TABLES, String(n));
    renderChips();
  }

  function updateStart() {
    var g = load();
    var inProgress = hasProgress(g);
    el.btnStart.textContent = inProgress ? 'Продолжить игру' : 'Начать игру';
    el.btnNew.hidden = !inProgress;
    renderChips();
  }

  // ---------- Экраны ----------
  function showScreen(name) {
    state.screen = name;
    ['start', 'rules', 'ready', 'game', 'end'].forEach(function (s) {
      el[s].classList.toggle('active', s === name);
    });
  }

  function goStart() {
    stopTimer();
    toggleOverlay(false);
    state.lastItem = -1;
    showScreen('start');
    updateStart();
  }

  function startOrResume() {
    ensureAudio();
    var g = load();
    state.game = g || { pos: 0, scores: {} };
    go(state.game.pos, 'fwd');
  }

  function newGame() {
    ensureAudio();
    lsDel(LS_GAME);
    state.game = { pos: 0, scores: {} };
    state.lastItem = -1;
    go(0, 'fwd');
  }

  function go(pos, dir) {
    pos = Math.max(0, Math.min(STEPS.length - 1, pos));
    state.game.pos = pos;
    save();
    stopTimer();
    var step = STEPS[pos];
    if (step.t === 'rules') { state.lastItem = -1; showScreen('rules'); return; }
    if (step.t === 'ready') {
      state.lastItem = -1;
      el.readySub.innerHTML = ITEMS.length + ' ' + plural(ITEMS.length, 'предмет', 'предмета', 'предметов') +
        ' · пишите в строки 1–' + ITEMS.length + ' · очки: <b>3 · 2 · 1</b>';
      showScreen('ready');
      return;
    }
    if (step.t === 'end') { state.lastItem = -1; goEnd(); return; }
    showScreen('game');
    renderItem(step, dir);
  }

  function goEnd() {
    renderBig(el.endBoard, true);
    var w = leaders();
    if (w.length === 1) el.endTitle.textContent = 'Победил стол ' + w[0] + '!';
    else if (w.length > 1) el.endTitle.textContent = 'Ничья: столы ' + listJoin(w) + '!';
    else el.endTitle.textContent = 'Итоги';
    showScreen('end');
    fanfare();
  }

  // ---------- Предмет ----------
  // Сдвиг, при котором фокус-точка в центре рамки, но фото не «отъезжает» от краёв
  // На этапе 1 у предмета может быть своя фокус-точка (f1), дальше – общая (fx, fy)
  function transformFor(item, s) {
    if (s >= REVEAL) return 'translate(0%, 0%) scale(1)';
    var z = item.zoom[s - 1];
    var fx = s === 1 && item.f1 ? item.f1[0] : item.fx;
    var fy = s === 1 && item.f1 ? item.f1[1] : item.fy;
    var tx = 50 - z * fx, ty = 50 - z * fy;
    var min = 100 - 100 * z;
    tx = Math.max(min, Math.min(0, tx));
    ty = Math.max(min, Math.min(0, ty));
    return 'translate(' + tx.toFixed(3) + '%, ' + ty.toFixed(3) + '%) scale(' + z + ')';
  }

  function renderItem(step, dir) {
    var item = itemAt(step.i);
    var isDemo = step.i === 0;
    var reveal = step.s === REVEAL;
    var fresh = state.lastItem !== step.i;
    state.lastItem = step.i;

    el.game.setAttribute('data-stage', reveal ? 'reveal' : String(step.s));
    el.game.classList.toggle('demo', isDemo);

    // Шапка
    el.counter.innerHTML = isDemo
      ? '<b>Пробный предмет</b> · не в счёт'
      : 'Предмет <b>' + step.i + '</b> из ' + ITEMS.length;
    el.progress.style.width = isDemo ? '0%' : ((step.i - 1 + step.s / REVEAL) / ITEMS.length * 100) + '%';
    renderMini();

    // Фото
    if (fresh) {
      el.zoomer.style.transition = 'none';
      el.frame.style.transition = 'none';
      el.photo.src = item.img;
      el.photo.alt = reveal ? item.name : 'Загаданный предмет';
      setDetail(item.detail);
    }
    el.credit.textContent = 'Фото: ' + item.credit + ' · Wikimedia Commons';
    layout();
    el.zoomer.style.transform = transformFor(item, step.s);
    if (fresh) {
      void el.zoomer.offsetWidth;
      el.zoomer.style.transition = '';
      el.frame.style.transition = '';
      el.frame.classList.remove('enter', 'enter-back');
      void el.frame.offsetWidth;
      el.frame.classList.add(dir === 'back' ? 'enter-back' : 'enter');
    } else if (dir) {
      whoosh(dir === 'back');
    }
    if (reveal) el.photo.alt = item.name;

    // Индикатор этапа
    if (!reveal) {
      var p = POINTS[step.s - 1];
      el.indText.innerHTML = 'Этап <b>' + step.s + '</b> из ' + STAGES + ' · <b class="c-gold">' + p + ' ' + plural(p, 'очко', 'очка', 'очков') + '</b>';
      el.indRow.innerHTML = '✏️ ' + (isDemo ? 'Строка <b>«П»</b>' : 'Строка <b>' + step.i + '</b>');
      el.indicator.setAttribute('data-s', step.s);
    }

    // Ответ
    if (reveal) {
      el.answer.textContent = nb(item.name);
      el.answerAlt.textContent = item.alt ? nb(item.alt) : '';
      el.answerAlt.hidden = !item.alt;
      renderTables();
      fitAnswer();
      if (dir !== 'back') fanfare();
    }

    // Кнопки
    el.btnNext.innerHTML = nextLabel(step) + ' <kbd>Space</kbd>';
    el.btnTimer.hidden = reveal;
  }

  // Чёткая вставка (кусок оригинала в высоком разрешении) поверх фото – для сильного увеличения.
  // Лежит в том же масштабируемом слое, поэтому совпадает с фото на всех этапах.
  function setDetail(d) {
    if (!d) { el.detail.hidden = true; el.detail.removeAttribute('src'); return; }
    el.detail.hidden = false;
    el.detail.src = d.src;
    el.detail.style.left = d.x + '%';
    el.detail.style.top = d.y + '%';
    el.detail.style.width = d.w + '%';
    el.detail.style.height = d.h + '%';
  }

  function nextLabel(step) {
    if (step.s < STAGES) return 'Отдалить → этап ' + (step.s + 1);
    if (step.s === STAGES) return 'Показать ответ';
    if (step.i === 0) return 'Дальше';
    if (step.i === ITEMS.length) return 'Итоги 🏆';
    return 'Следующий предмет';
  }

  function renderTables(flashT) {
    var step = STEPS[state.game.pos];
    if (!step || step.t !== 'item' || step.i === 0) { el.tablesBox.innerHTML = ''; return; }
    var sc = itemScores(itemAt(step.i).id);
    var n = state.tables;
    var cols = n <= 3 ? n : n === 4 ? 2 : (n <= 6 || n === 9) ? 3 : 4;
    el.tablesBox.style.setProperty('--cols', cols);
    el.tablesBox.innerHTML = '';
    for (var t = 1; t <= n; t++) {
      var v = sc[t] || 0;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tbl v' + v + (flashT === t ? ' pop' : '');
      b.dataset.t = t;
      b.title = t <= 10 ? 'Клавиша ' + (t % 10) : '';
      b.innerHTML = '<span class="tbl-n">Стол ' + t + '</span><span class="tbl-v">' + (v ? '+' + v : '–') + '</span>';
      el.tablesBox.appendChild(b);
    }
  }

  // Рамка фото – по пропорциям снимка, вписана в доступное место
  function layout() {
    if (state.screen !== 'game' || !state.game) return;
    var step = STEPS[state.game.pos];
    if (!step || step.t !== 'item') return;
    var item = itemAt(step.i);
    var bw = el.frameBox.clientWidth, bh = el.frameBox.clientHeight;
    if (!bw || !bh) return;
    var ar = item.w / item.h;
    var w = bw, h = bw / ar;
    if (h > bh) { h = bh; w = bh * ar; }
    el.frame.style.width = Math.floor(w) + 'px';
    el.frame.style.height = Math.floor(h) + 'px';
  }

  // Подгоняем размер названия под боковую панель
  function fitAnswer() {
    var a = el.answer;
    var size = Math.min(window.innerHeight * 0.13, window.innerWidth * 0.065, 150);
    a.style.fontSize = size + 'px';
    var guard = 0;
    var maxW = el.side.clientWidth;
    while (size > 24 && (a.scrollWidth > maxW + 1 || a.offsetHeight > size * 2.5) && guard++ < 120) {
      size -= 2;
      a.style.fontSize = size + 'px';
    }
  }

  // ---------- Навигация ----------
  function next() {
    if (!el.overlay.hidden) { toggleOverlay(false); return; }
    if (state.screen === 'start') { startOrResume(); return; }
    if (state.screen === 'end') { goStart(); return; }
    if (!state.game) return;
    if (state.game.pos < STEPS.length - 1) go(state.game.pos + 1, 'fwd');
  }

  function prev() {
    if (!el.overlay.hidden) { toggleOverlay(false); return; }
    if (!state.game || state.screen === 'start') return;
    if (state.game.pos > 0) go(state.game.pos - 1, 'back');
    else goStart();
  }

  // ---------- Таймер ----------
  var RING_LEN = 2 * Math.PI * 52;

  function setTimerBtn(running) {
    el.btnTimer.innerHTML = running ? '⏹ Стоп таймер <kbd>T</kbd>' : '⏱ Таймер ' + TIMER_SEC + ' с <kbd>T</kbd>';
  }

  function toggleTimer() {
    var step = state.game ? STEPS[state.game.pos] : null;
    if (state.screen !== 'game' || !step || step.s === REVEAL) return;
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
      if (left <= 5) { el.timer.classList.add('warn'); beep(880, 0.08, 'sine', 0.22); }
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

  // «Вжух» при отдалении (вниз по частоте), при возврате – вверх
  function whoosh(up) {
    if (state.muted || !audio) return;
    var t0 = audio.currentTime;
    var osc = audio.createOscillator();
    var g = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(up ? 300 : 900, t0);
    osc.frequency.exponentialRampToValueAtTime(up ? 900 : 300, t0 + 0.5);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    osc.connect(g).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + 0.6);
  }

  function fanfare() {
    if (state.muted || !audio) return;
    [523.25, 659.25, 783.99].forEach(function (f, i) { beep(f, 0.12, 'square', 0.1, i * 0.07); });
    [1046.5, 1318.5, 1568].forEach(function (f) { beep(f, 0.5, 'triangle', 0.12, 0.22); });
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
  el.chips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip-btn');
    if (b) setTables(Number(b.dataset.n));
  });
  el.btnStart.addEventListener('click', startOrResume);
  el.btnNew.addEventListener('click', function () {
    if (confirm('Начать новую игру? Все очки будут сброшены.')) newGame();
  });
  $('btn-rules-go').addEventListener('click', next);
  $('btn-ready-go').addEventListener('click', next);
  $('btn-ready-back').addEventListener('click', prev);
  el.btnNext.addEventListener('click', next);
  $('btn-prev').addEventListener('click', prev);
  el.btnTimer.addEventListener('click', toggleTimer);
  el.timer.addEventListener('click', toggleTimer);
  $('btn-board').addEventListener('click', function () { toggleOverlay(); });
  el.mini.addEventListener('click', function () { toggleOverlay(); });
  $('btn-sound').addEventListener('click', toggleMute);
  $('btn-fs').addEventListener('click', toggleFullscreen);
  $('btn-home').addEventListener('click', goStart);
  $('btn-end-back').addEventListener('click', prev);
  $('btn-tostart').addEventListener('click', goStart);
  el.overlay.addEventListener('click', function () { toggleOverlay(false); });
  el.tablesBox.addEventListener('click', function (e) {
    var b = e.target.closest('.tbl');
    if (b) cycleTable(Number(b.dataset.t));
  });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    var handled = true;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') next();
    else if (k === 'ArrowLeft' || k === 'PageUp') prev();
    else if (/^[0-9]$/.test(k)) cycleTable(k === '0' ? 10 : Number(k));
    else if (k === 'f' || k === 'F' || k === 'а' || k === 'А') toggleFullscreen();
    else if (k === 'm' || k === 'M' || k === 'ь' || k === 'Ь') toggleMute();
    else if (k === 's' || k === 'S' || k === 'ы' || k === 'Ы') toggleOverlay();
    else if (k === 't' || k === 'T' || k === 'е' || k === 'Е') toggleTimer();
    else if (k === 'Escape') {
      if (!el.overlay.hidden) toggleOverlay(false);
      else if (state.timerId) stopTimer();
      else handled = false;
    } else handled = false;
    if (handled) {
      e.preventDefault();
      // Убираем фокус с кнопки, чтобы пробел не «кликал» её повторно
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
  });

  var resizeRaf = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(function () {
      el.frame.style.transition = 'none';
      layout();
      void el.frame.offsetWidth;
      el.frame.style.transition = '';
      if (state.screen === 'game' && el.game.getAttribute('data-stage') === 'reveal') fitAnswer();
    });
  });

  // ---------- Отладка: #debug=start|rules|ready|item|end|board&i=3&s=2&tables=8&fake=1&tie=1&timer=1 ----------
  // (s=1..4 – этапы, s=5 – ответ; подбор этапа 1: &f1=40,40&z1=15&nodetail=1)
  function fakeScores(tie) {
    var sc = {};
    ITEMS.forEach(function (it, idx) {
      var m = {};
      for (var t = 1; t <= state.tables; t++) {
        var v = (t * 7 + idx * 3) % 6;  // детерминированно: 0..5 → 0..4
        if (v > 4) v = 0;
        if (v) m[t] = v;
      }
      sc[it.id] = m;
    });
    if (tie) {
      // Столы 2 и 5 – поровну и больше всех
      state.game = { pos: 0, scores: sc };
      var best = bestScore(), s2 = total(2), s5 = total(5);
      sc.bonus2 = { 2: best + 3 - s2 };
      sc.bonus5 = { 5: best + 3 - s5 };
    }
    return sc;
  }

  function applyDebug() {
    var h = location.hash.replace(/^#/, '');
    if (h.indexOf('debug=') < 0) return false;
    var p = {};
    h.split('&').forEach(function (kv) { var a = kv.split('='); p[a[0]] = decodeURIComponent(a[1] || ''); });
    state.debug = true;
    if (p.tables) state.tables = Math.max(2, Math.min(12, Number(p.tables)));
    state.game = { pos: 0, scores: p.fake ? fakeScores(!!p.tie) : {} };
    var scr = p.debug;
    if (scr === 'start') { goStart(); return true; }
    var pos = 0;
    if (scr === 'ready') pos = STEPS.findIndex(function (s) { return s.t === 'ready'; });
    else if (scr === 'end') pos = STEPS.length - 1;
    else if (scr === 'item' || scr === 'board') {
      var i = Number(p.i || 1), s = Number(p.s || 1);
      var it = itemAt(i);
      if (it && p.f1) it.f1 = p.f1.split(',').map(Number);
      if (it && p.z1) it.zoom[0] = Number(p.z1);
      if (it && p.nodetail) it.detail = null;
      pos = STEPS.findIndex(function (st) { return st.t === 'item' && st.i === i && st.s === s; });
      if (pos < 0) pos = 1;
    }
    go(pos);
    if (scr === 'board') toggleOverlay(true);
    if (p.timer) { toggleTimer(); state.timerLeft = 6; tick(); }
    return true;
  }

  // ---------- Инициализация ----------
  initSnow($('snow'));
  document.body.classList.toggle('muted', state.muted);
  if (!applyDebug()) updateStart();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (state.screen === 'game' && el.game.getAttribute('data-stage') === 'reveal') fitAnswer();
    });
  }
  window.__ugaday = { state: state, ITEMS: ITEMS, DEMO: DEMO, STEPS: STEPS, total: total, go: go, cycleTable: cycleTable };
})();
