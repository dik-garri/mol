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

  var LS_INDEX = 'naskolko-index';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  // ---------- Состояние ----------
  var state = { screen: 'start', index: 0 };

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $('screen-start'), game: $('screen-game'), end: $('screen-end'),
    startCount: $('start-count'), counter: $('counter'), progress: $('progress-fill'),
    stage: $('stage'), card: $('q-card'), who: $('q-who'), hint: $('q-hint'),
    text: $('q-text'), options: $('options'), endSub: $('end-sub')
  };

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  // Неразрывный пробел перед тире – чтобы строка не начиналась с «–»
  function nb(s) { return s.replace(/ –/g, ' –'); }

  // ---------- Экраны ----------
  function showScreen(name) {
    state.screen = name;
    el.start.classList.toggle('active', name === 'start');
    el.game.classList.toggle('active', name === 'game');
    el.end.classList.toggle('active', name === 'end');
  }

  function startGame() {
    var saved = Number(lsGet(LS_INDEX));
    state.index = saved > 0 && saved < QUESTIONS.length ? saved : 0;
    showScreen('game');
    render('fwd');
  }

  function goStart() { showScreen('start'); updateStart(); }

  function goEnd() {
    var n = QUESTIONS.length;
    el.endSub.textContent = 'Сыграли ' + n + ' ' + plural(n, 'вопрос', 'вопроса', 'вопросов') + '. У какой пары больше всех совпадений?';
    lsSet(LS_INDEX, '0');
    showScreen('end');
  }

  function updateStart() {
    var saved = Number(lsGet(LS_INDEX));
    var n = QUESTIONS.length;
    el.startCount.textContent = saved > 0 && saved < n
      ? '· продолжить с ' + (saved + 1) + '-го'
      : '· ' + n + ' ' + plural(n, 'вопрос', 'вопроса', 'вопросов');
  }

  // ---------- Вопрос ----------
  function render(dir) {
    var item = QUESTIONS[state.index];
    var who = WHO[item.who];
    lsSet(LS_INDEX, String(state.index));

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

    var total = QUESTIONS.length;
    el.counter.innerHTML = 'Вопрос <b>' + (state.index + 1) + '</b> из ' + total;
    el.progress.style.width = ((state.index + 1) / total * 100) + '%';

    el.card.classList.remove('enter', 'enter-back');
    void el.card.offsetWidth;
    if (dir) el.card.classList.add(dir === 'back' ? 'enter-back' : 'enter');
    fit();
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
    if (state.screen === 'start') { startGame(); return; }
    if (state.screen === 'end') { goStart(); return; }
    if (state.index < QUESTIONS.length - 1) {
      state.index++;
      render('fwd');
    } else {
      goEnd();
    }
  }

  function prev() {
    if (state.screen === 'end') {
      state.index = QUESTIONS.length - 1;
      showScreen('game');
      render('back');
      return;
    }
    if (state.screen !== 'game') return;
    if (state.index > 0) {
      state.index--;
      render('back');
    }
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
  $('btn-start').addEventListener('click', startGame);
  $('btn-next').addEventListener('click', next);
  $('btn-prev').addEventListener('click', prev);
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
  updateStart();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.__naskolko = { state: state, QUESTIONS: QUESTIONS, fit: fit };
})();
