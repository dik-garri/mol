/* «Кто из вас?» – рождественская игра на проектор для семейных пар.
 * Vanilla JS, без сборки и без fetch – работает и через file://, и на GitHub Pages.
 */
(function () {
  'use strict';

  // ---------- Колода ----------
  // Только окончание фразы «Кто из вас скорее…»
  var CATEGORIES = [
    { key: 'home', name: 'Быт', color: '#5B8CA8', items: [
      'потеряет ключи?',
      'забудет выключить свет или утюг?',
      'съест последний кусок торта?',
      'заблудится даже с навигатором?',
      'проспит будильник?',
      'купит ненужное «по акции»?',
      'оставит кружку где попало?',
      'забудет, зачем зашёл в комнату?',
      'будет спорить с навигатором?',
      'уснёт перед телевизором?',
      'будет искать телефон, держа его в руке?',
      'перетянет на себя одеяло?',
      'встанет раньше в выходной?'
    ]},
    { key: 'character', name: 'Характер', color: '#D9827A', items: [
      'первым извинится после ссоры?',
      'заплачет на трогательном фильме?',
      'дольше всех будет прощаться в гостях?',
      'опоздает на собрание?',
      'первым заговорит с незнакомцем?',
      'скажет «я же говорил(а)»?',
      'будет волноваться по пустякам?',
      'рискнёт попробовать незнакомое блюдо?',
      'первым уступит в споре?',
      'громче всех будет петь в машине?',
      'рассмеётся в неподходящий момент?',
      'проболтается о сюрпризе?'
    ]},
    { key: 'xmas', name: 'Рождество и зима', color: '#D4A843', items: [
      'купит подарки в последний день?',
      'первым начнёт украшать дом к Рождеству?',
      'съест больше всех за праздничным столом?',
      'первым уснёт в новогоднюю ночь?',
      'найдёт свой подарок заранее и попробует угадать, что внутри?',
      'слепит снеговика?',
      'поскользнётся на льду?',
      'включит рождественские песни ещё в ноябре?',
      'первым замёрзнет на прогулке?',
      'начнёт игру в снежки?',
      'перепутает, кому какой подарок?'
    ]}
  ];
  var CUSTOM_CAT = { key: 'custom', name: 'Свои', color: '#B9A6E0', items: [] };

  var LS_CUSTOM = 'kto-iz-vas-custom';
  var LS_CATS = 'kto-iz-vas-cats';
  var LS_SIZE = 'kto-iz-vas-size';
  var LS_MUTED = 'kto-iz-vas-muted';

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
    size: 0,
    used: {},             // текст -> true (показанные в этой сессии)
    muted: lsGet(LS_MUTED) === '1',
    timers: []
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
    endSub: $('end-sub')
  };

  // ---------- Свои вопросы ----------
  function normalizeCustom(line) {
    var s = line.trim();
    if (!s) return '';
    s = s.replace(/^кто\s+из\s+(вас|нас)(\s+скорее(\s+всего)?)?/i, '');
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
    showScreen('start');
    renderCategories();
  }

  function goEnd() {
    cancelCountdown();
    var n = state.deck.length;
    el.endSub.textContent = 'Сыграли ' + n + ' ' + plural(n, 'вопрос', 'вопроса', 'вопросов');
    showScreen('end');
  }

  function setPhase(p) {
    state.phase = p;
    el.game.setAttribute('data-phase', p);
  }

  function renderQuestion(dir) {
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
    if (state.phase === 'show') { setPhase('q'); renderQuestion('back'); return; }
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
  el.btnStart.addEventListener('click', startRound);
  $('btn-vote').addEventListener('click', startCountdown);
  $('btn-next').addEventListener('click', next);
  $('btn-again').addEventListener('click', startRound);
  $('btn-tostart').addEventListener('click', goStart);
  $('btn-home').addEventListener('click', goStart);
  $('btn-fs').addEventListener('click', toggleFullscreen);
  $('btn-sound').addEventListener('click', toggleMute);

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
    } else if (k === 'm' || k === 'M' || k === 'ь' || k === 'Ь') {
      toggleMute();
    } else if (k === 'Escape') {
      if (state.phase === 'count') prev();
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
    initSnow($('snow'));
    el.custom.value = lsGet(LS_CUSTOM) || '';
    CUSTOM_CAT.items = readCustom();
    var saved = null;
    try { saved = JSON.parse(lsGet(LS_CATS) || 'null'); } catch (e) { saved = null; }
    allCats().forEach(function (c) {
      state.enabled[c.key] = saved && typeof saved[c.key] === 'boolean' ? saved[c.key] : true;
    });
    if (CUSTOM_CAT.items.length) el.customDetails.open = true;
    var size = Number(lsGet(LS_SIZE));
    state.size = [10, 20, 30, 0].indexOf(size) >= 0 && lsGet(LS_SIZE) !== null ? size : 0;
    document.body.classList.toggle('muted', state.muted);
    renderCategories();
    renderSize();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (state.screen === 'game') fitText(); });
    }
    // Хук для отладки в консоли
    window.__ktoIzVas = { state: state, fitText: fitText, CATEGORIES: CATEGORIES };
  })();
})();
