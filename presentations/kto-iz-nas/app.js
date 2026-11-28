/* «Кто из нас?» – игра на проектор.
 * Vanilla JS, без сборки и без fetch – работает и через file://, и на GitHub Pages.
 */
(function () {
  'use strict';

  // ---------- Колода ----------
  // Только окончание фразы «Кто из нас скорее всего…»
  var CATEGORIES = [
    { key: 'fun', name: 'Весёлые', color: '#D4A843', items: [
      'уснёт на собственной свадьбе?',
      'заблудится в торговом центре?',
      'выживет на необитаемом острове, имея при себе только ложку?',
      'подружится с голубем и даст ему имя?',
      'будет вести переговоры с осой, чтобы она сама улетела?',
      'получит суперсилу – и будет с её помощью искать потерянные носки?',
      'будет разговаривать с цветами, и они от этого будут лучше расти?',
      'придумает новый вид спорта?',
      'сможет уговорить кота добровольно принять ванну?',
      'напишет песню про чайник – и она станет хитом?',
      'станет чемпионом мира по игре «камень-ножницы-бумага»?',
      'станет лучшим другом инопланетянина?',
      'построит из подушек шалаш размером с целую комнату?',
      'если станет супергероем, будет носить плащ из пледа?',
      'найдёт общий язык с любым дедушкой на лавочке?',
      'будет спорить с навигатором – и окажется прав?',
      'первым увидит снег и побежит лепить снеговика?',
      'откроет кафе, где все блюда сделаны из картошки?',
      'соберёт шкаф без инструкции – и не останется ни одной лишней детали?',
      'приручит дракона?',
      'выберется из любого квеста быстрее всех?',
      'получит суперсилу – мгновенно засыпать где угодно?',
      'превратит обычную поездку в магазин в настоящее приключение?'
    ]},
    { key: 'future', name: 'Будущее', color: '#5B8CA8', items: [
      'станет миллионером и всё раздаст?',
      'полетит в космос?',
      'изобретёт вещь, которой будет пользоваться весь мир?',
      'напишет книгу, которую переведут на 50 языков?',
      'станет знаменитым шеф-поваром?',
      'откроет пекарню с самыми вкусными булочками в городе?',
      'будет жить в доме на дереве?',
      'объедет весь мир на велосипеде?',
      'в 80 лет будет кататься на скейтборде?',
      'снимет фильм, который получит премию?',
      'первым купит летающую машину?',
      'заведёт ферму с альпаками?',
      'откроет музей самых странных вещей?',
      'станет ведущим самого доброго шоу на телевидении?',
      'станет учителем, которого ученики будут вспоминать всю жизнь?',
      'будет выступать на сцене перед целым стадионом?',
      'станет капитаном огромного корабля?'
    ]},
    { key: 'church', name: 'Церковь и лагерь', color: '#5BA88C', items: [
      'первым проснётся в лагере и разбудит всех песней?',
      'возьмёт в поездку чемодан, в котором есть вообще всё – даже запасная подушка для соседа?',
      'выучит всю Книгу Притчей наизусть?',
      'знает больше всех песен из сборника?',
      'первым вызовется мыть посуду после общения?',
      'устроит в лагере ночной поход смотреть на звёзды?',
      'будет вести молодёжку через 20 лет?',
      'разожжёт костёр с одной спички?',
      'приготовит чай на всю молодёжку?',
      'придумает лучшую игру для молодёжки?',
      'возьмёт гитару в поход и не выпустит её из рук?',
      'научит попугая цитировать Притчи?',
      'быстрее всех найдёт в Библии любой стих?',
      'проведёт экскурсию по лесу, как настоящий рейнджер?',
      'первым попробует новое блюдо в лагерной столовой?',
      'будет рассказывать самые интересные истории у костра?',
      'поедет миссионером на другой конец света?'
    ]},
    { key: 'warm', name: 'Тёплые', color: '#C75B5B', warm: true, items: [
      'придёт на помощь в 3 часа ночи?',
      'поддержит, когда тяжело?',
      'помолится за тебя, даже если ты не просил?',
      'первым заметит, что кому-то грустно?',
      'выслушает до конца и не перебьёт?',
      'поделится последним бутербродом?',
      'первым поздравит с днём рождения?',
      'скажет доброе слово именно тогда, когда оно нужнее всего?',
      'позовёт новенького сесть рядом?',
      'приедет помогать с переездом – и останется до последней коробки?',
      'напишет «как ты?» просто так?',
      'сохранит твой секрет?'
    ]}
  ];
  var CUSTOM_CAT = { key: 'custom', name: 'Свои', color: '#B9A6E0', items: [] };

  var LS_CUSTOM = 'kto-iz-nas-custom';
  var LS_CATS = 'kto-iz-nas-cats';
  var LS_SIZE = 'kto-iz-nas-size';
  var LS_MUTED = 'kto-iz-nas-muted';

  // ---------- Хранилище (с защитой от приватного режима) ----------
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  // ---------- Состояние ----------
  var state = {
    screen: 'start',      // start | game | end
    phase: 'q',           // q | count | show
    deck: [],             // [{text, cat}]
    index: 0,
    enabled: {},          // key -> bool
    size: 20,
    used: {},             // текст -> true (показанные в этой сессии)
    muted: lsGet(LS_MUTED) === '1',
    timers: [],
    timerId: null,
    timerLeft: 0
  };

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    start: $('screen-start'), game: $('screen-game'), end: $('screen-end'),
    cats: $('categories'), sizeBox: $('round-size'), custom: $('custom-input'),
    customCount: $('custom-count'), customDetails: $('custom-details'),
    btnStart: $('btn-start'), startCount: $('start-count'), startWarn: $('start-warn'),
    counter: $('counter'), progress: $('progress-fill'),
    qCard: $('q-card'), qCat: $('q-cat'), qBox: $('q-box'), qText: $('q-text'),
    countdown: $('countdown'), cdNum: $('cd-num'), cdRing: $('cd-ring'),
    timer: $('timer'), timerRing: $('timer-ring'), timerNum: $('timer-num'),
    endSub: $('end-sub')
  };

  // ---------- Свои вопросы ----------
  function normalizeCustom(line) {
    var s = line.trim();
    if (!s) return '';
    s = s.replace(/^кто\s+из\s+нас(\s+скорее\s+всего)?/i, '');
    s = s.replace(/^[\s.…,:–\u2014-]+/, '').trim();
    if (!s) return '';
    s = s.replace(/[\s.…]+$/, '');
    if (!/[?!]$/.test(s)) s += '?';
    s = s.replace(/\u2014/g, '–');
    return s.charAt(0).toLowerCase() === s.charAt(0) ? s : s.charAt(0).toLowerCase() + s.slice(1);
  }
  function readCustom() {
    var seen = {};
    return el.custom.value.split('\n').map(normalizeCustom).filter(function (s) {
      if (!s || seen[s]) return false;
      seen[s] = true;
      return true;
    });
  }

  // ---------- Стартовый экран ----------
  function allCats() { return CATEGORIES.concat([CUSTOM_CAT]); }

  function renderCategories() {
    CUSTOM_CAT.items = readCustom();
    el.cats.innerHTML = '';
    allCats().forEach(function (c) {
      var n = c.items.length;
      var label = document.createElement('label');
      label.className = 'chip';
      label.style.setProperty('--c', c.color);
      var on = !!state.enabled[c.key] && n > 0;
      if (on) label.classList.add('on');
      if (n === 0) label.classList.add('disabled');
      if (c.key === 'custom' && n === 0) label.hidden = true;
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = on;
      input.disabled = n === 0;
      input.addEventListener('change', function () {
        state.enabled[c.key] = input.checked;
        lsSet(LS_CATS, JSON.stringify(state.enabled));
        renderCategories();
      });
      var box = document.createElement('span');
      box.className = 'chip-box';
      var name = document.createElement('span');
      name.textContent = c.name;
      var cnt = document.createElement('span');
      cnt.className = 'chip-n';
      cnt.textContent = n;
      label.appendChild(input); label.appendChild(box); label.appendChild(name); label.appendChild(cnt);
      el.cats.appendChild(label);
    });
    updateStartCount();
  }

  function poolSize() {
    return allCats().reduce(function (sum, c) {
      return sum + (state.enabled[c.key] ? c.items.length : 0);
    }, 0);
  }

  function updateStartCount() {
    var total = poolSize();
    var n = state.size > 0 ? Math.min(state.size, total) : total;
    el.startCount.textContent = total ? '· ' + n + ' ' + plural(n, 'вопрос', 'вопроса', 'вопросов') : '';
    el.btnStart.disabled = total === 0;
    el.startWarn.hidden = total !== 0;
    var cn = CUSTOM_CAT.items.length;
    el.customCount.textContent = cn ? '(' + cn + ')' : '';
  }

  function renderSize() {
    Array.prototype.forEach.call(el.sizeBox.querySelectorAll('.chip-btn'), function (b) {
      b.classList.toggle('on', Number(b.dataset.size) === state.size);
    });
    updateStartCount();
  }

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  // ---------- Колода раунда ----------
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Сначала ещё не показанные в этой сессии, потом – уже были
  function pick(list, n) {
    var fresh = shuffle(list.filter(function (q) { return !state.used[q.text]; }));
    var old = shuffle(list.filter(function (q) { return state.used[q.text]; }));
    return fresh.concat(old).slice(0, n);
  }

  function buildDeck() {
    var warm = [], other = [];
    allCats().forEach(function (c) {
      if (!state.enabled[c.key]) return;
      c.items.forEach(function (t) {
        (c.warm ? warm : other).push({ text: t, cat: c });
      });
    });
    var total = warm.length + other.length;
    var n = state.size > 0 ? Math.min(state.size, total) : total;
    // Сохраняем пропорцию тёплых вопросов
    var nWarm = total ? Math.round(n * warm.length / total) : 0;
    nWarm = Math.min(nWarm, warm.length);
    var nOther = Math.min(n - nWarm, other.length);
    nWarm = Math.min(n - nOther, warm.length);
    var w = pick(warm, nWarm);
    var o = pick(other, nOther);
    if (!w.length) return o;
    if (!o.length) return w;
    // Равномерно вставляем тёплые вопросы между остальными (с небольшим сдвигом)
    var deck = o.slice();
    var step = (deck.length + w.length) / w.length;
    for (var i = 0; i < w.length; i++) {
      var jitter = (Math.random() - 0.5) * step * 0.5;
      var pos = Math.round(step * i + step / 2 + jitter);
      pos = Math.max(0, Math.min(deck.length, pos));
      deck.splice(pos, 0, w[i]);
    }
    return deck;
  }

  // ---------- Переходы ----------
  function showScreen(name) {
    state.screen = name;
    el.start.classList.toggle('active', name === 'start');
    el.game.classList.toggle('active', name === 'game');
    el.end.classList.toggle('active', name === 'end');
  }

  function startRound() {
    ensureAudio();
    CUSTOM_CAT.items = readCustom();
    var deck = buildDeck();
    if (!deck.length) return;
    state.deck = deck;
    state.index = 0;
    showScreen('game');
    setPhase('q');
    renderQuestion('fwd');
  }

  function goStart() {
    cancelCountdown();
    stopTimer();
    showScreen('start');
    renderCategories();
  }

  function goEnd() {
    cancelCountdown();
    stopTimer();
    var n = state.deck.length;
    el.endSub.textContent = 'Сыграли ' + n + ' ' + plural(n, 'вопрос', 'вопроса', 'вопросов');
    showScreen('end');
  }

  function setPhase(p) {
    state.phase = p;
    el.game.setAttribute('data-phase', p);
  }

  function renderQuestion(dir) {
    stopTimer();
    var q = state.deck[state.index];
    state.used[q.text] = true;
    // Неразрывный пробел перед тире – чтобы строка не начиналась с «–»
    el.qText.textContent = '…' + q.text.replace(/ –/g, '\u00A0–');
    el.qCat.textContent = q.cat.name;
    el.qCat.style.setProperty('--c', q.cat.color);
    var total = state.deck.length;
    el.counter.innerHTML = 'Вопрос <b>' + (state.index + 1) + '</b> из ' + total;
    el.progress.style.width = ((state.index + 1) / total * 100) + '%';
    el.qCard.classList.remove('enter', 'enter-back');
    void el.qCard.offsetWidth;
    if (dir) el.qCard.classList.add(dir === 'back' ? 'enter-back' : 'enter');
    fitText();
  }

  // Подбираем максимальный размер шрифта, при котором вопрос помещается в коробку
  function fitText() {
    var box = el.qBox, t = el.qText;
    var phaseShow = state.phase === 'show';
    var max = phaseShow
      ? Math.min(window.innerWidth * 0.04, window.innerHeight * 0.065, 64)
      : Math.min(window.innerWidth * 0.072, window.innerHeight * 0.13, 140);
    var min = phaseShow ? 16 : 26;
    var size = Math.max(max, min);
    t.style.fontSize = size + 'px';
    var guard = 0;
    while (size > min && (t.scrollHeight > box.clientHeight || t.scrollWidth > box.clientWidth) && guard++ < 200) {
      size -= 2;
      t.style.fontSize = size + 'px';
    }
  }

  function next() {
    if (state.screen === 'start') { startRound(); return; }
    if (state.screen === 'end') { startRound(); return; }
    if (state.phase === 'q') { startCountdown(); return; }
    if (state.phase === 'count') { finishCountdown(); return; }
    if (state.phase === 'show') {
      if (state.index < state.deck.length - 1) {
        state.index++;
        setPhase('q');
        renderQuestion('fwd');
      } else {
        goEnd();
      }
    }
  }

  function prev() {
    if (state.screen === 'end') {
      showScreen('game');
      setPhase('q');
      renderQuestion('back');
      return;
    }
    if (state.screen !== 'game') return;
    if (state.phase === 'count') { cancelCountdown(); setPhase('q'); fitText(); return; }
    if (state.phase === 'show') { stopTimer(); setPhase('q'); renderQuestion('back'); return; }
    if (state.phase === 'q' && state.index > 0) {
      state.index--;
      renderQuestion('back');
    }
  }

  // ---------- Отсчёт 3-2-1 ----------
  var CD_COLORS = ['#5B8CA8', '#5BA88C', '#C75B5B'];

  function startCountdown() {
    if (state.phase !== 'q') return;
    ensureAudio();
    setPhase('count');
    el.countdown.hidden = false;
    var steps = [3, 2, 1];
    steps.forEach(function (n, i) {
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

  function finishCountdown() {
    clearTimers();
    el.countdown.style.setProperty('--c', '#D4A843');
    el.cdNum.className = 'cd-num';
    el.cdNum.innerHTML = '<span class="cd-hand">👉</span>ПОКАЗЫВАЙ!';
    el.cdRing.className = 'cd-ring';
    void el.cdNum.offsetWidth;
    el.cdNum.className = 'cd-num final';
    el.cdRing.className = 'cd-ring go';
    fanfare();
    state.timers.push(setTimeout(function () {
      el.countdown.hidden = true;
      setPhase('show');
      fitText();
    }, 1300));
    // Чтобы повторное нажатие в эти 1.3 с не перескакивало вопрос
    state.phase = 'count-final';
  }

  function clearTimers() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
  }

  function cancelCountdown() {
    clearTimers();
    el.countdown.hidden = true;
  }

  // ---------- Таймер 30 сек ----------
  var RING_LEN = 2 * Math.PI * 52;

  var btnTimer = $('btn-timer');
  function setTimerBtn(running) {
    btnTimer.innerHTML = running ? '⏹ Стоп таймер <kbd>T</kbd>' : '⏱ Таймер 30 с <kbd>T</kbd>';
  }

  function toggleTimer() {
    if (state.screen !== 'game' || state.phase !== 'show') return;
    if (state.timerId) { stopTimer(); return; }
    setTimerBtn(true);
    ensureAudio();
    state.timerLeft = 30;
    el.timer.hidden = false;
    el.timer.classList.remove('warn', 'done');
    el.timerRing.style.transition = 'none';
    el.timerRing.style.strokeDashoffset = '0';
    void el.timerRing.getBoundingClientRect();
    el.timerRing.style.transition = '';
    el.timerNum.textContent = '30';
    beep(660, 0.1, 'sine', 0.25);
    state.timerId = setInterval(tick, 1000);
  }

  function tick() {
    state.timerLeft--;
    var left = state.timerLeft;
    el.timerRing.style.strokeDashoffset = String(RING_LEN * (1 - left / 30));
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

  function fanfare() {
    if (state.muted || !audio) return;
    // Быстрое арпеджио вверх + аккорд
    [523.25, 659.25, 783.99].forEach(function (f, i) { beep(f, 0.12, 'square', 0.12, i * 0.07); });
    [1046.5, 1318.5, 1568].forEach(function (f) { beep(f, 0.5, 'triangle', 0.14, 0.22); });
    // «Вжух» – скользящая частота
    var t0 = audio.currentTime;
    var osc = audio.createOscillator();
    var g = audio.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t0);
    osc.frequency.exponentialRampToValueAtTime(1200, t0 + 0.22);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
    osc.connect(g).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + 0.3);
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

  // ---------- События ----------
  el.btnStart.addEventListener('click', startRound);
  $('btn-vote').addEventListener('click', startCountdown);
  $('btn-next').addEventListener('click', next);
  btnTimer.addEventListener('click', toggleTimer);
  $('btn-again').addEventListener('click', startRound);
  $('btn-tostart').addEventListener('click', goStart);
  $('btn-home').addEventListener('click', goStart);
  $('btn-fs').addEventListener('click', toggleFullscreen);
  $('btn-sound').addEventListener('click', toggleMute);
  el.timer.addEventListener('click', toggleTimer);

  el.sizeBox.addEventListener('click', function (e) {
    var b = e.target.closest('.chip-btn');
    if (!b) return;
    state.size = Number(b.dataset.size);
    lsSet(LS_SIZE, String(state.size));
    renderSize();
  });

  var customTimer = null;
  el.custom.addEventListener('input', function () {
    lsSet(LS_CUSTOM, el.custom.value);
    clearTimeout(customTimer);
    customTimer = setTimeout(function () {
      var hadNone = CUSTOM_CAT.items.length === 0;
      CUSTOM_CAT.items = readCustom();
      if (hadNone && CUSTOM_CAT.items.length) state.enabled.custom = true;
      renderCategories();
    }, 250);
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'TEXTAREA' || tag === 'INPUT') {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    var handled = true;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown') {
      next();
    } else if (k === 'ArrowLeft' || k === 'PageUp') {
      prev();
    } else if (k === 'Enter') {
      if (state.screen === 'game') {
        if (state.phase === 'q') startCountdown();
        else if (state.phase === 'show') next();
      } else {
        startRound();
      }
    } else if (k === 'f' || k === 'F' || k === 'а' || k === 'А') {
      toggleFullscreen();
    } else if (k === 't' || k === 'T' || k === 'е' || k === 'Е') {
      toggleTimer();
    } else if (k === 'm' || k === 'M' || k === 'ь' || k === 'Ь') {
      toggleMute();
    } else if (k === 'Escape') {
      if (state.phase === 'count') prev();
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
    resizeRaf = requestAnimationFrame(function () { if (state.screen === 'game') fitText(); });
  });

  // ---------- Инициализация ----------
  (function init() {
    el.custom.value = lsGet(LS_CUSTOM) || '';
    CUSTOM_CAT.items = readCustom();
    var saved = null;
    try { saved = JSON.parse(lsGet(LS_CATS) || 'null'); } catch (e) { saved = null; }
    allCats().forEach(function (c) {
      state.enabled[c.key] = saved && typeof saved[c.key] === 'boolean' ? saved[c.key] : true;
    });
    if (CUSTOM_CAT.items.length) el.customDetails.open = true;
    var size = Number(lsGet(LS_SIZE));
    state.size = [10, 20, 30, 0].indexOf(size) >= 0 && lsGet(LS_SIZE) !== null ? size : 20;
    document.body.classList.toggle('muted', state.muted);
    renderCategories();
    renderSize();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (state.screen === 'game') fitText(); });
    }
    // Хук для отладки в консоли
    window.__ktoIzNas = { state: state, fitText: fitText, CATEGORIES: CATEGORIES };
  })();
})();
