/* «Насколько ты меня знаешь?» – игра на проектор для семейных пар.
 * Vanilla JS, без сборки и без fetch – работает и через file://, и на GitHub Pages.
 */
(function () {
  'use strict';

  // ---------- Вопросы ----------
  // who: 'm' – вопрос о муже, 'w' – вопрос о жене
  var QUESTIONS = [
    { who: 'm', q: 'Что он делает первым делом утром?', a: ['Хватает телефон', 'Идёт умываться', 'Ставит чайник', '«Ещё пять минуточек»'] },
    { who: 'w', q: 'У неё внезапно свободный час дома. Чем займётся?', a: ['Домашними делами', 'Поспит', 'Телефон или сериал', 'Позвонит маме или подруге'] },
    { who: 'm', q: 'Как он ведёт себя, когда заболел?', a: ['Терпит молча и идёт на работу', 'Лежит и ждёт заботы', 'Лечится по-своему', 'Уверен, что это конец'] },
    { who: 'w', q: 'Что она скорее всего забудет, выходя из дома?', a: ['Ключи', 'Телефон', 'Пакет или сумку', 'Ничего – она всё помнит'] },
    { who: 'm', q: 'Его отправили в магазин за хлебом. Что будет?', a: ['Купит только хлеб', 'Хлеб и что-нибудь вкусное', 'Позвонит уточнить, какой хлеб', 'Купит всё, кроме хлеба'] },
    { who: 'w', q: 'Что её больше всего раздражает в быту?', a: ['Разбросанные вещи', 'Немытая посуда', 'Опоздания', 'Когда не слышат с первого раза'] },
    { who: 'm', q: 'Сколько раз он нажимает «отложить» на будильнике?', a: ['Ни разу', 'Один', 'Два-три', 'Будильник бессилен'] },
    { who: 'w', q: 'Как она собирается в поездку?', a: ['По списку, за неделю', 'Накануне вечером', 'За час до выхода', 'Собирает муж'] },
    { who: 'm', q: 'Его идеальный выходной?', a: ['Выспаться и быть дома', 'Природа, шашлыки', 'В гостях, с друзьями', 'Дела по дому, гараж'] },
    { who: 'w', q: 'Какой подарок её больше всего обрадует?', a: ['Цветы', 'Что-то практичное для дома', 'Свидание вдвоём', 'Украшение'] },
    { who: 'm', q: 'Что он закажет в кафе?', a: ['Мясо', 'Бургер', 'Плов или что-то национальное', 'Что посоветует жена'] },
    { who: 'w', q: 'Какой фильм она выберет на вечер?', a: ['Комедию', 'Мелодраму', 'Детектив', 'Всё равно уснёт через 10 минут'] },
    { who: 'm', q: 'Что он пьёт охотнее всего?', a: ['Чёрный чай', 'Зелёный чай', 'Кофе', 'Компот или воду'] },
    { who: 'w', q: 'Её любимое время года?', a: ['Зима', 'Весна', 'Лето', 'Осень'] },
    { who: 'm', q: 'Куда он поехал бы в отпуск, если бы выбирал сам?', a: ['На море', 'В горы', 'По городам', 'Никуда – дома лучше'] },
    { who: 'w', q: 'Что она выберет в кондитерской?', a: ['Пирожное', 'Шоколад', 'Мороженое', '«Я только посмотреть»'] },
    { who: 'm', q: 'Что играет у него в машине или наушниках?', a: ['Христианская музыка', 'Подкасты или проповеди', 'Что попадётся на радио', 'Тишина'] },
    { who: 'w', q: 'Ей подарили день без дел. Куда она пойдёт?', a: ['В салон', 'В кафе с подругой', 'По магазинам', 'Останется дома в тишине'] },
    { who: 'm', q: 'Его любимое блюдо на праздничном столе?', a: ['Оливье', 'Мясное горячее', 'Селёдка под шубой', 'Торт'] },
    { who: 'w', q: 'Что ей больше всего нравится в Рождестве?', a: ['Праздничное богослужение', 'Украшать дом', 'Встречи с родными', 'Подарки'] },
    { who: 'm', q: 'Когда он покупает подарки к праздникам?', a: ['Заранее', 'За неделю', 'В последний день', 'Подарки покупает жена «от нас двоих»'] },
    { who: 'w', q: 'Как она встречает первый снег?', a: ['Радуется как ребёнок', 'Любуется из окна', 'Ворчит, что скользко и холодно', 'Сразу достаёт тёплые вещи'] },
    { who: 'm', q: 'Чем он скорее займётся зимним вечером?', a: ['Уснёт на диване', 'Посмотрит фильм', 'Попьёт чай и поговорит', 'Засидится в телефоне'] },
    { who: 'w', q: 'Что она обязательно сделает перед праздником?', a: ['Генеральную уборку', 'Наготовит на целый полк', 'Купит новый наряд', 'Украсит дом'] },
    { who: 'm', q: 'Что он делает в новогоднюю ночь в 00:30?', a: ['Ест', 'Спит', 'Всех поздравляет по телефону', 'Смотрит салют на улице'] },
    { who: 'w', q: 'Какой зимний отдых она выберет?', a: ['Каток', 'Горы и лыжи', 'Кафе с какао', 'Дома под пледом'] },
    { who: 'm', q: 'Как он наряжает ёлку?', a: ['С удовольствием и сам', 'Только достаёт коробки', 'Вешает гирлянду, остальное – жена', 'Обходит ёлку стороной'] },
    { who: 'w', q: 'Что ей тяжелее всего зимой?', a: ['Мёрзнут руки и ноги', 'Рано темнеет', 'Тяжёлая одежда', 'Гололёд'] },
    { who: 'm', q: 'Он заблудился на машине. Что он делает?', a: ['Сразу включает навигатор', 'Едет «по ощущениям»', 'Спрашивает дорогу', 'Отдаёт навигацию жене'] },
    { who: 'w', q: 'Сколько ей нужно времени, чтобы собраться в гости?', a: ['15 минут', 'Полчаса', 'Час', '«Я почти готова» (ещё час)'] },
    { who: 'm', q: 'Что он скорее всего съест ночью из холодильника?', a: ['Колбасу', 'Сладкое', 'Остатки ужина', 'Ничего – ночью он не ест'] },
    { who: 'w', q: 'Пришли неожиданные гости. Что она делает?', a: ['Радуется', 'Паникует из-за беспорядка', 'Сразу ставит чайник и накрывает', 'Говорит мужу: «Предупреждать надо!»'] },
    { who: 'm', q: 'Какой подарок он хотел бы получить?', a: ['Инструмент или технику', 'Одежду', 'Поездку или впечатление', '«Мне ничего не надо»'] },
    { who: 'w', q: 'Что она делает первым делом, придя домой?', a: ['Переодевается', 'Идёт на кухню', 'Садится отдохнуть', 'Рассказывает, как прошёл день'] },
    { who: 'm', q: 'У него выдался свободный час. Чем займётся?', a: ['Спортом', 'Поспит', 'Телефон или видео', 'Каким-нибудь делом по дому'] },
    { who: 'w', q: 'Её любимый вечер вдвоём?', a: ['Прогулка', 'Фильм дома', 'Ужин в кафе', 'Разговор за чаем'] }
  ];

  var WHO = {
    m: { label: 'Вопрос о муже', icon: '👨', hint: 'Муж – свой ответ · Жена – угадывает' },
    w: { label: 'Вопрос о жене', icon: '👩', hint: 'Жена – свой ответ · Муж – угадывает' }
  };

  var COUPLES = 3;        // пар на сцене
  var PER_SIDE = 5;       // вопросов о муже и о жене у каждой пары (итого 10)
  var LS_GAME = 'naskolko-game-v2';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }

  // ---------- Состояние ----------
  // game = { couples: [{ qs: [индексы QUESTIONS], res: [true|false|null] }], reserve: [индексы], c, i }
  var state = { screen: 'start', game: null };

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $('screen-start'), intro: $('screen-intro'), game: $('screen-game'), end: $('screen-end'),
    btnStart: $('btn-start'), btnNew: $('btn-new'),
    introPrev: $('intro-prev'), introTitle: $('intro-title'), introBoard: $('intro-board'),
    counter: $('counter'), progress: $('progress-fill'), board: $('board'),
    stage: $('stage'), card: $('q-card'), who: $('q-who'), hint: $('q-hint'),
    text: $('q-text'), options: $('options'), stamp: $('stamp'),
    btnYes: $('btn-yes'), btnNo: $('btn-no'), btnReserve: $('btn-reserve'), reserveN: $('reserve-n'),
    endTitle: $('end-title'), endBoard: $('end-board')
  };

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  // Неразрывный пробел перед тире – чтобы строка не начиналась с «–»
  function nb(s) { return s.replace(/ –/g, ' –'); }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---------- Раздача вопросов ----------
  // Каждой паре – случайные 5 вопросов о муже + 5 о жене (через один), остальное – в запас
  function deal() {
    var m = [], w = [];
    QUESTIONS.forEach(function (q, idx) { (q.who === 'm' ? m : w).push(idx); });
    shuffle(m); shuffle(w);
    var couples = [];
    for (var c = 0; c < COUPLES; c++) {
      var qs = [];
      for (var k = 0; k < PER_SIDE; k++) {
        qs.push(m[c * PER_SIDE + k]);
        qs.push(w[c * PER_SIDE + k]);
      }
      couples.push({ qs: qs, res: qs.map(function () { return null; }) });
    }
    var reserve = shuffle(m.slice(COUPLES * PER_SIDE).concat(w.slice(COUPLES * PER_SIDE)));
    return { couples: couples, reserve: reserve, c: 0, i: 0 };
  }

  function save() { if (state.game) lsSet(LS_GAME, JSON.stringify(state.game)); }

  function load() {
    var g = null;
    try { g = JSON.parse(lsGet(LS_GAME) || 'null'); } catch (e) { g = null; }
    if (!g || !g.couples || g.couples.length !== COUPLES || !g.reserve) return null;
    return g;
  }

  function score(c) {
    return state.game.couples[c].res.filter(function (r) { return r === true; }).length;
  }
  function played(c) {
    return state.game.couples[c].res.some(function (r) { return r !== null; });
  }
  function finished() {
    var g = state.game;
    return g.c === COUPLES - 1 && g.i === g.couples[g.c].qs.length - 1 && g.couples[g.c].res[g.i] !== null;
  }

  // ---------- Табло ----------
  function renderBoard(box, opts) {
    var g = state.game;
    box.innerHTML = '';
    var best = -1, winners = [];
    if (opts.final) {
      for (var k = 0; k < COUPLES; k++) best = Math.max(best, score(k));
      for (var j = 0; j < COUPLES; j++) if (score(j) === best && best > 0) winners.push(j);
    }
    g.couples.forEach(function (cp, c) {
      var t = document.createElement('div');
      t.className = 'team';
      if (opts.current === c) t.classList.add('current');
      if (opts.final && winners.indexOf(c) >= 0) t.classList.add('winner');
      var name = document.createElement('span');
      name.className = 'team-name';
      name.textContent = 'Пара ' + (c + 1);
      var sc = document.createElement('span');
      sc.className = 'team-score';
      var upcoming = !played(c) && opts.current !== undefined && c > opts.current;
      sc.textContent = upcoming ? '–' : score(c);
      t.appendChild(name);
      t.appendChild(sc);
      if (opts.big) {
        var of = document.createElement('span');
        of.className = 'team-of';
        of.textContent = upcoming ? 'ещё впереди' : 'из ' + cp.qs.length;
        t.appendChild(of);
      }
      box.appendChild(t);
    });
    return winners;
  }

  // ---------- Экраны ----------
  function showScreen(name) {
    state.screen = name;
    el.start.classList.toggle('active', name === 'start');
    el.intro.classList.toggle('active', name === 'intro');
    el.game.classList.toggle('active', name === 'game');
    el.end.classList.toggle('active', name === 'end');
  }

  function updateStart() {
    var g = load();
    var inProgress = g && g.couples.some(function (cp) { return cp.res.some(function (r) { return r !== null; }); });
    el.btnStart.textContent = inProgress ? 'Продолжить игру' : 'Начать игру';
    el.btnNew.hidden = !inProgress;
  }

  function goStart() { showScreen('start'); updateStart(); }

  function startOrResume() {
    var g = load();
    if (!g) { newGame(); return; }
    state.game = g;
    var cp = g.couples[g.c];
    var any = cp.res.some(function (r) { return r !== null; });
    if (finished()) goEnd();
    else if (g.i === 0 && !any) goIntro(g.c);
    else goGame(g.c, g.i);
  }

  function newGame() {
    state.game = deal();
    save();
    goIntro(0);
  }

  function goIntro(c) {
    var g = state.game;
    g.c = c; g.i = 0;
    save();
    if (c > 0) {
      var s = score(c - 1), n = g.couples[c - 1].qs.length;
      el.introPrev.textContent = 'Пара ' + c + ' угадала ' + s + ' из ' + n + '. Спасибо, аплодисменты!';
      el.introPrev.hidden = false;
    } else {
      el.introPrev.hidden = true;
    }
    el.introTitle.textContent = 'Пара ' + (c + 1);
    renderBoard(el.introBoard, { current: c, big: true });
    showScreen('intro');
  }

  function goGame(c, i, dir) {
    var g = state.game;
    g.c = c; g.i = i;
    save();
    showScreen('game');
    render(dir || 'fwd');
  }

  function goEnd() {
    var winners = renderBoard(el.endBoard, { final: true, big: true });
    if (winners.length === 1) el.endTitle.textContent = 'Победила пара ' + (winners[0] + 1) + '!';
    else if (winners.length > 1) el.endTitle.textContent = 'Ничья: пары ' + winners.map(function (w) { return w + 1; }).join(' и ') + '!';
    else el.endTitle.textContent = 'Итоги';
    showScreen('end');
  }

  // ---------- Вопрос ----------
  function render(dir) {
    var g = state.game, cp = g.couples[g.c];
    var item = QUESTIONS[cp.qs[g.i]];
    var who = WHO[item.who];

    el.game.setAttribute('data-who', item.who);
    el.who.innerHTML = '<span class="who-icon" aria-hidden="true">' + who.icon + '</span>' + who.label;
    el.hint.textContent = who.hint;
    el.text.textContent = nb(item.q);
    el.options.innerHTML = '';
    item.a.forEach(function (ans, i) {
      var li = document.createElement('li');
      li.className = 'opt';
      var num = document.createElement('span');
      num.className = 'opt-num';
      num.textContent = i + 1;
      var txt = document.createElement('span');
      txt.className = 'opt-text';
      txt.textContent = nb(ans);
      li.appendChild(num);
      li.appendChild(txt);
      el.options.appendChild(li);
    });

    var n = cp.qs.length;
    el.counter.innerHTML = '<b>Пара ' + (g.c + 1) + '</b> · вопрос <b>' + (g.i + 1) + '</b> из ' + n;
    el.progress.style.width = ((g.i + 1) / n * 100) + '%';
    renderBoard(el.board, { current: g.c });
    renderMark(false);
    el.reserveN.textContent = '(' + g.reserve.length + ')';
    el.btnReserve.disabled = g.reserve.length === 0;

    el.card.classList.remove('enter', 'enter-back');
    void el.card.offsetWidth;
    if (dir) el.card.classList.add(dir === 'back' ? 'enter-back' : 'enter');
    fit();
  }

  function renderMark(animate) {
    var g = state.game, r = g.couples[g.c].res[g.i];
    el.btnYes.classList.toggle('on', r === true);
    el.btnNo.classList.toggle('on', r === false);
    if (r === null) { el.stamp.hidden = true; return; }
    el.stamp.className = 'stamp ' + (r ? 'yes' : 'no');
    el.stamp.textContent = r ? 'Совпало! +1' : 'Не совпало';
    el.stamp.hidden = false;
    if (animate) {
      void el.stamp.offsetWidth;
      el.stamp.classList.add('pop');
    }
  }

  function mark(val) {
    if (state.screen !== 'game') return;
    var g = state.game, res = g.couples[g.c].res;
    res[g.i] = res[g.i] === val ? null : val;   // повторное нажатие снимает отметку
    save();
    renderMark(true);
    renderBoard(el.board, { current: g.c });
  }

  // Заменить текущий вопрос запасным (того же типа, если есть)
  function fromReserve() {
    if (state.screen !== 'game') return;
    var g = state.game;
    if (!g.reserve.length) return;
    var cp = g.couples[g.c];
    var who = QUESTIONS[cp.qs[g.i]].who;
    var pos = -1;
    for (var k = 0; k < g.reserve.length; k++) {
      if (QUESTIONS[g.reserve[k]].who === who) { pos = k; break; }
    }
    if (pos < 0) pos = 0;
    cp.qs[g.i] = g.reserve.splice(pos, 1)[0];
    cp.res[g.i] = null;
    save();
    render('fwd');
  }

  // Подбираем масштаб, при котором карточка целиком помещается в сцену
  function fit() {
    if (state.screen !== 'game') return;
    var w = window.innerWidth, h = window.innerHeight;
    var k = Math.min(w / 1600, h / 900);
    var size = Math.max(Math.min(64 * k * 1.25, 96), 22);
    var guard = 0;
    el.card.style.setProperty('--fs', size + 'px');
    while (size > 14 && el.card.scrollHeight > el.stage.clientHeight - 4 && guard++ < 120) {
      size -= 1;
      el.card.style.setProperty('--fs', size + 'px');
    }
  }

  function next() {
    if (state.screen === 'start') { startOrResume(); return; }
    if (state.screen === 'intro') { goGame(state.game.c, 0); return; }
    if (state.screen === 'end') { goStart(); return; }
    var g = state.game, n = g.couples[g.c].qs.length;
    if (g.i < n - 1) goGame(g.c, g.i + 1);
    else if (g.c < COUPLES - 1) goIntro(g.c + 1);
    else goEnd();
  }

  function prev() {
    var g = state.game;
    if (!g) return;
    if (state.screen === 'end') { goGame(COUPLES - 1, g.couples[COUPLES - 1].qs.length - 1, 'back'); return; }
    if (state.screen === 'intro') {
      if (g.c > 0) goGame(g.c - 1, g.couples[g.c - 1].qs.length - 1, 'back');
      else goStart();
      return;
    }
    if (state.screen !== 'game') return;
    if (g.i > 0) goGame(g.c, g.i - 1, 'back');
    else goIntro(g.c);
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
    if (confirm('Начать новую игру? Текущий счёт будет сброшен.')) { lsDel(LS_GAME); newGame(); }
  });
  $('btn-intro-go').addEventListener('click', next);
  $('btn-intro-back').addEventListener('click', prev);
  $('btn-next').addEventListener('click', next);
  $('btn-prev').addEventListener('click', prev);
  el.btnYes.addEventListener('click', function () { mark(true); });
  el.btnNo.addEventListener('click', function () { mark(false); });
  el.btnReserve.addEventListener('click', fromReserve);
  $('btn-home').addEventListener('click', goStart);
  $('btn-fs').addEventListener('click', toggleFullscreen);
  $('btn-back').addEventListener('click', prev);
  $('btn-tostart').addEventListener('click', goStart);

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    var handled = true;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') next();
    else if (k === 'ArrowLeft' || k === 'PageUp') prev();
    else if (k === 'ArrowUp') mark(true);
    else if (k === 'ArrowDown') mark(false);
    else if (k === 'z' || k === 'Z' || k === 'я' || k === 'Я') fromReserve();
    else if (k === 'f' || k === 'F' || k === 'а' || k === 'А') toggleFullscreen();
    else handled = false;
    if (handled) {
      e.preventDefault();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
  });

  var resizeRaf = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(fit);
  });

  // ---------- Инициализация ----------
  initSnow($('snow'));
  lsDel('naskolko-index'); // ключ старой версии
  updateStart();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.__naskolko = { state: state, QUESTIONS: QUESTIONS, fit: fit, deal: deal };
})();
