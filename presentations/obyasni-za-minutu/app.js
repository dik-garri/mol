/* «Объясни за минуту» – vanilla JS, без сборки, работает через file:// и GitHub Pages.
 * Состояние хранится в localStorage (ключ STORE_KEY), чтобы случайный рефреш не сбрасывал игру.
 */
(function () {
  'use strict';

  /* ================= Колода ================= */

  const WORDS = {
    easy: [
      'кошка', 'собака', 'пицца', 'мороженое', 'телефон', 'холодильник', 'автобус', 'футбол',
      'учитель', 'торт', 'банан', 'зонтик', 'кровать', 'зубная щётка', 'велосипед', 'самолёт',
      'жираф', 'пингвин', 'крокодил', 'арбуз', 'пельмени', 'блины', 'шоколад', 'чайник',
      'подушка', 'носки', 'рюкзак', 'каникулы', 'снеговик', 'пляж', 'врач', 'повар',
      'пожарный', 'наушники', 'будильник', 'лифт', 'светофор', 'подарок', 'ёлка', 'кенгуру',
      'обезьяна', 'хомяк', 'попкорн', 'бутерброд', 'очки', 'варежки', 'качели', 'радуга',
      'зеркало', 'лягушка', 'ракета', 'поезд', 'дождь', 'кукуруза',
      // библейские / церковные
      'Библия', 'молитва', 'ковчег', 'ангел', 'крест', 'хор', 'пастор', 'Ной', 'голубь', 'церковь'
    ],
    medium: [
      'микроволновка', 'пылесос', 'домофон', 'экзамен', 'шпаргалка', 'перемена', 'зарядка', 'пароль',
      'смайлик', 'подписчик', 'блогер', 'самокат', 'такси', 'парикмахер', 'программист', 'сантехник',
      'курьер', 'хоккей', 'шахматы', 'марафон', 'кинотеатр', 'аэропорт', 'библиотека', 'зоопарк',
      'аквапарк', 'чихать', 'храпеть', 'шептать', 'обнимать', 'опоздать', 'верблюд', 'осьминог',
      'улитка', 'ёжик', 'павлин', 'шаурма', 'суши', 'омлет', 'кетчуп', 'сгущёнка',
      'палатка', 'костёр', 'рыбалка', 'стиральная машина', 'утюг', 'батарейка', 'флешка', 'пульт',
      'карусель', 'фонарик', 'вратарь', 'судья', 'почтальон', 'чемодан', 'бассейн',
      // библейские / церковные
      'манна', 'Голиаф', 'крещение', 'Давид', 'Моисей', 'проповедь', 'пророк', 'псалом',
      'Иона', 'Вифлеем', 'пастух', 'ясли', 'десять заповедей'
    ],
    hard: [
      'прокрастинация', 'дедлайн', 'автозамена', 'спойлер', 'мем', 'лайфхак', 'капча', 'скриншот',
      'дрон', 'навигатор', 'пробка', 'очередь', 'сосед сверху', 'ремонт', 'переезд', 'дежавю',
      'эхо', 'сквозняк', 'икота', 'мурашки', 'щекотка', 'аплодисменты', 'автограф', 'кроссворд',
      'лабиринт', 'хамелеон', 'ленивец', 'светлячок', 'фокусник', 'экскурсовод', 'дирижёр', 'космонавт',
      'археолог', 'землетрясение', 'невесомость', 'отражение', 'тень', 'гравитация', 'пазл', 'вдохновение',
      'ностальгия', 'сюрприз', 'гололёд', 'телепорт',
      // библейские / церковные
      'Вавилонская башня', 'Красное море', 'Тайная вечеря', 'Закхей', 'Самсон', 'блудный сын',
      'горчичное зерно', 'Иерихон'
    ]
  };

  const LEVEL_NAMES = { all: 'все слова', easy: 'лёгкие', medium: 'средние', hard: 'сложные' };

  function poolFor(level) {
    if (level === 'all') return WORDS.easy.concat(WORDS.medium, WORDS.hard);
    return WORDS[level].slice();
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ================= Состояние ================= */

  const STORE_KEY = 'obyasni-za-minutu-v1';

  function defaultState() {
    return {
      phase: 'setup',          // setup | ready | playing | last | summary | over
      teams: ['Команда 1', 'Команда 2'],
      settings: { duration: 60, roundsPerTeam: 4, level: 'all', skipPenalty: 0 },
      sound: true,
      current: 0,              // чья очередь
      roundNo: 0,              // номер текущего (или последнего сыгранного) раунда
      deck: [],
      deckPos: 0,
      rounds: [],              // [{ team, words: [{ w, ok, last? }] }]
      word: null,              // слово на экране
      remaining: 60000,        // мс, когда раунд на паузе
      endAt: 0,                // timestamp окончания, когда раунд идёт
      paused: false
    };
  }

  let S = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const s = Object.assign(defaultState(), JSON.parse(raw));
      s.settings = Object.assign(defaultState().settings, s.settings);
      // После рефреша идущий раунд встаёт на паузу
      if (s.phase === 'playing' && !s.paused) {
        s.remaining = Math.max(0, s.endAt - Date.now());
        s.paused = true;
        if (s.remaining <= 0) s.phase = 'last';
      }
      return s;
    } catch (e) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(S));
    } catch (e) { /* приватный режим – играем без сохранения */ }
  }

  /* ================= Счёт ================= */

  function wordPoints(w) {
    if (w.ok) return 1;
    if (w.last) return 0;                 // недоугаданное последнее слово – без штрафа
    return S.settings.skipPenalty ? -1 : 0;
  }

  function roundPoints(r) {
    return r.words.reduce((sum, w) => sum + wordPoints(w), 0);
  }

  function scores() {
    const sc = [0, 0];
    S.rounds.forEach(r => { sc[r.team] += roundPoints(r); });
    return sc;
  }

  function totalRounds() { return S.settings.roundsPerTeam * 2; }
  function curRound() { return S.rounds[S.rounds.length - 1]; }

  /* ================= Звук (Web Audio) ================= */

  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  function tone(freq, start, dur, type, vol) {
    if (!S.sound || !audioCtx) return;
    const t0 = audioCtx.currentTime + start;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  const sfx = {
    tick() { tone(880, 0, 0.09, 'square', 0.08); },
    ok() { tone(660, 0, 0.12, 'sine', 0.2); tone(990, 0.07, 0.16, 'sine', 0.2); },
    skip() { tone(240, 0, 0.16, 'triangle', 0.18); },
    end() {
      tone(523, 0, 0.22, 'square', 0.16);
      tone(392, 0.22, 0.22, 'square', 0.16);
      tone(262, 0.44, 0.55, 'square', 0.18);
    },
    start() { tone(523, 0, 0.1, 'sine', 0.2); tone(784, 0.1, 0.18, 'sine', 0.2); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.2)); }
  };

  /* ================= DOM ================= */

  const $ = id => document.getElementById(id);
  const app = $('app');
  const screens = ['setup', 'ready', 'play', 'last', 'summary', 'over'];
  const phaseScreen = { setup: 'setup', ready: 'ready', playing: 'play', last: 'last', summary: 'summary', over: 'over' };

  function showScreen(name) {
    screens.forEach(n => {
      const el = $('screen-' + n);
      const on = n === name;
      if (on && !el.classList.contains('show')) el.classList.add('show');
      if (!on) el.classList.remove('show');
    });
  }

  function setWordText(el, text) {
    el.textContent = text || '';
    el.classList.remove('len-m', 'len-l');
    const longest = (text || '').split(' ').reduce((m, p) => Math.max(m, p.length), 0);
    if (longest > 11 || (text || '').length > 16) el.classList.add('len-l');
    else if (longest > 8 || (text || '').length > 11) el.classList.add('len-m');
  }

  /* ---------- Табло ---------- */

  let shownScores = null;

  function renderTopbar() {
    const sc = scores();
    [0, 1].forEach(i => {
      const nameEl = document.querySelector('.team-name[data-team="' + i + '"]');
      if (nameEl.getAttribute('contenteditable') !== 'true') nameEl.textContent = S.teams[i];
      const scEl = $('score-' + i);
      if (shownScores && shownScores[i] !== sc[i]) {
        const cls = sc[i] > shownScores[i] ? 'bump' : 'drop';
        scEl.classList.remove('bump', 'drop');
        void scEl.offsetWidth;
        scEl.classList.add(cls);
      }
      scEl.textContent = sc[i];
      document.querySelector('.team-card[data-team="' + i + '"]')
        .classList.toggle('active', S.current === i && ['ready', 'playing', 'last', 'summary'].includes(S.phase));
    });
    shownScores = sc;
    app.classList.toggle('no-active', ['setup', 'over'].includes(S.phase));

    const rn = $('round-no');
    if (S.phase === 'setup') rn.textContent = 'Две команды · ' + S.settings.duration + ' секунд';
    else if (S.phase === 'over') rn.textContent = 'Игра окончена';
    else {
      const n = S.phase === 'ready' ? S.roundNo + 1 : S.roundNo;
      rn.textContent = 'Раунд ' + Math.min(n, totalRounds()) + ' из ' + totalRounds();
    }
    document.body.classList.toggle('team-1', S.current === 1);
  }

  /* ---------- Подсказка клавиш ---------- */

  const HOTKEYS = {
    setup: '<b>Enter</b> – начать игру · клик по названию команды – переименовать',
    ready: '<b>Enter</b> – старт раунда · <b>F</b> – во весь экран',
    playing: '<b>Space</b> / <b>→</b> – угадали · <b>←</b> / <b>S</b> – пропуск · <b>P</b> – пауза',
    last: '<b>→</b> / <b>Space</b> – угадали · <b>←</b> / <b>S</b> – нет',
    summary: '<b>Enter</b> – дальше · клик по слову – исправить отметку',
    over: '<b>Enter</b> – новая игра'
  };

  /* ---------- Рендер всего ---------- */

  function render() {
    renderTopbar();
    showScreen(phaseScreen[S.phase]);
    $('hotkeys').innerHTML = HOTKEYS[S.phase] || '';
    $('btn-sound').innerHTML = S.sound
      ? '<i class="fa-solid fa-volume-high"></i>'
      : '<i class="fa-solid fa-volume-xmark"></i>';

    if (S.phase === 'setup') renderSetup();
    if (S.phase === 'ready') $('ready-team').textContent = S.teams[S.current];
    if (S.phase === 'playing') renderPlay();
    if (S.phase === 'last') setWordText($('last-word'), S.word);
    if (S.phase === 'summary') renderSummary();
    if (S.phase === 'over') renderOver();
  }

  function renderSetup() {
    [0, 1].forEach(i => {
      const inp = $('name-' + i);
      if (document.activeElement !== inp) inp.value = S.teams[i];
    });
    document.querySelectorAll('.seg').forEach(seg => {
      const key = seg.dataset.setting;
      seg.querySelectorAll('button').forEach(b => {
        b.classList.toggle('on', String(S.settings[key]) === b.dataset.value);
      });
    });
    const n = poolFor(S.settings.level).length;
    $('deck-info').textContent = 'В колоде: ' + n + ' ' + plural(n, 'слово', 'слова', 'слов') + ' (' + LEVEL_NAMES[S.settings.level] +
      ') · ' + totalRounds() + ' раундов по ' + S.settings.duration + ' с';
  }

  function renderPlay() {
    const r = curRound();
    const ok = r ? r.words.filter(w => w.ok).length : 0;
    $('tally-ok').textContent = ok;
    $('tally-skip').textContent = r ? r.words.length - ok : 0;
    $('screen-play').classList.toggle('paused', S.paused);
    $('timer').classList.toggle('paused', S.paused);
    $('btn-pause').innerHTML = S.paused ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-pause"></i>';
    const wordEl = $('word');
    if (wordEl.dataset.w !== S.word) {
      wordEl.dataset.w = S.word || '';
      setWordText(wordEl, S.word);
    }
    renderTimer();
  }

  const RING_LEN = 2 * Math.PI * 54;
  let lastSecond = null;

  function timeLeft() {
    return S.paused ? S.remaining : Math.max(0, S.endAt - Date.now());
  }

  function renderTimer() {
    const ms = timeLeft();
    const sec = Math.ceil(ms / 1000);
    $('timer-num').textContent = sec;
    const frac = Math.max(0, Math.min(1, ms / (S.settings.duration * 1000)));
    $('ring-fg').style.strokeDashoffset = (RING_LEN * (1 - frac)).toFixed(1);
    $('timer').classList.toggle('danger', sec <= 5 && ms > 0);
    return sec;
  }

  function renderSummary() {
    const r = curRound();
    const pts = roundPoints(r);
    $('summary-title').innerHTML = '';
    const t = document.createElement('span');
    t.textContent = S.teams[r.team] + ' ';
    const p = document.createElement('span');
    p.className = 'plus';
    p.textContent = (pts > 0 ? '+' : pts < 0 ? '−' : '') + Math.abs(pts) + ' ' + plural(Math.abs(pts), 'очко', 'очка', 'очков');
    $('summary-title').append(t, p);

    const list = $('word-list');
    list.innerHTML = '';
    if (!r.words.length) {
      const e = document.createElement('p');
      e.className = 'empty-list';
      e.textContent = 'В этом раунде слов не было';
      list.append(e);
    }
    r.words.forEach((w, idx) => {
      const chip = document.createElement('button');
      chip.className = 'chip ' + (w.ok ? 'ok' : 'no');
      chip.innerHTML = '<i class="fa-solid ' + (w.ok ? 'fa-check' : 'fa-xmark') + '"></i>';
      const span = document.createElement('span');
      span.className = 'w';
      span.textContent = w.w;
      chip.append(span);
      if (w.last) {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = 'последнее';
        chip.append(tag);
      }
      chip.addEventListener('click', () => {
        w.ok = !w.ok;
        save();
        render();
      });
      list.append(chip);
    });

    const isLast = S.roundNo >= totalRounds();
    $('btn-next-label').textContent = isLast ? 'Итоги игры' : 'Ход: ' + S.teams[1 - S.current];
    $('btn-finish').style.display = isLast ? 'none' : '';
  }

  function renderOver() {
    const sc = scores();
    const tie = sc[0] === sc[1];
    const win = sc[0] > sc[1] ? 0 : 1;
    $('over-kicker').textContent = tie ? 'Результат' : 'Победила';
    $('over-winner').textContent = tie ? 'Ничья!' : S.teams[win];
    document.body.classList.toggle('team-1', !tie && win === 1);
    $('over-winner').style.color = tie ? 'var(--text)' : '';
    [0, 1].forEach(i => {
      $('over-name-' + i).textContent = S.teams[i];
      $('over-score-' + i).textContent = sc[i];
      document.querySelector('.over-score.t' + i).classList.toggle('win', !tie && win === i);
    });
    const all = S.rounds.reduce((a, r) => a.concat(r.words), []);
    const ok = all.filter(w => w.ok).length;
    $('over-stats').textContent = 'Сыграно раундов: ' + S.rounds.length + ' · угадано слов: ' + ok + ' из ' + all.length;
  }

  function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  /* ================= Игровая логика ================= */

  let timerId = null;

  function startTicker() {
    stopTicker();
    lastSecond = null;
    timerId = setInterval(onTick, 100);
  }
  function stopTicker() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function onTick() {
    if (S.phase !== 'playing' || S.paused) return;
    const sec = renderTimer();
    if (sec !== lastSecond) {
      if (lastSecond !== null && sec <= 5 && sec > 0) sfx.tick();
      lastSecond = sec;
      save();
    }
    if (timeLeft() <= 0) timeUp();
  }

  function nextWord() {
    if (S.deckPos >= S.deck.length) return null;
    return S.deck[S.deckPos++];
  }

  function beginGame() {
    [0, 1].forEach(i => {
      const v = $('name-' + i).value.trim();
      S.teams[i] = v || 'Команда ' + (i + 1);
    });
    S.deck = shuffle(poolFor(S.settings.level));
    S.deckPos = 0;
    S.rounds = [];
    S.roundNo = 0;
    S.current = 0;
    S.word = null;
    S.phase = 'ready';
    shownScores = null;
    save();
    render();
  }

  function startRound() {
    ensureAudio();
    const w = nextWord();
    if (!w) { S.phase = 'over'; save(); render(); return; }
    S.roundNo += 1;
    S.rounds.push({ team: S.current, words: [] });
    S.word = w;
    S.paused = false;
    S.endAt = Date.now() + S.settings.duration * 1000;
    S.remaining = S.settings.duration * 1000;
    S.phase = 'playing';
    sfx.start();
    save();
    render();
    popWord();
    startTicker();
  }

  function popWord() {
    const el = $('word');
    el.classList.remove('pop', 'out-ok', 'out-skip');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  function flashBtn(id) {
    const b = $(id);
    b.classList.remove('flash');
    void b.offsetWidth;
    b.classList.add('flash');
    setTimeout(() => b.classList.remove('flash'), 150);
  }

  let busy = false;   // защита от двойного нажатия во время анимации

  function mark(ok) {
    if (S.phase !== 'playing' || S.paused || busy || !S.word) return;
    ensureAudio();
    curRound().words.push({ w: S.word, ok: ok });
    ok ? sfx.ok() : sfx.skip();
    flashBtn(ok ? 'btn-ok' : 'btn-skip');
    const el = $('word');
    el.classList.remove('pop');
    el.classList.add(ok ? 'out-ok' : 'out-skip');
    busy = true;
    const nw = nextWord();
    S.word = nw;
    save();
    renderTopbar();
    setTimeout(() => {
      busy = false;
      if (S.phase !== 'playing') return;
      if (!nw) { finishRound(); return; }   // колода закончилась
      renderPlay();
      popWord();
    }, 200);
  }

  function togglePause() {
    if (S.phase !== 'playing') return;
    if (S.paused) {
      S.endAt = Date.now() + S.remaining;
      S.paused = false;
      startTicker();
    } else {
      S.remaining = Math.max(0, S.endAt - Date.now());
      S.paused = true;
      stopTicker();
    }
    save();
    renderPlay();
  }

  function timeUp() {
    stopTicker();
    sfx.end();
    S.remaining = 0;
    S.paused = false;
    if (S.word) {
      S.phase = 'last';
    } else {
      finishRound();
      return;
    }
    save();
    render();
  }

  function lastWord(ok) {
    if (S.phase !== 'last') return;
    curRound().words.push({ w: S.word, ok: ok, last: true });
    S.word = null;
    S.phase = 'summary';
    if (ok) sfx.ok();
    save();
    render();
  }

  function finishRound() {
    stopTicker();
    S.word = null;
    S.phase = 'summary';
    save();
    render();
  }

  function nextTurn() {
    if (S.phase !== 'summary') return;
    if (S.roundNo >= totalRounds() || S.deckPos >= S.deck.length) {
      endGame();
      return;
    }
    S.current = 1 - S.current;
    S.phase = 'ready';
    save();
    render();
  }

  let overAt = 0;

  function endGame() {
    stopTicker();
    overAt = Date.now();
    S.phase = 'over';
    save();
    render();
    sfx.win();
    confetti();
  }

  function newGame() {
    stopTicker();
    const keep = { teams: S.teams.slice(), settings: Object.assign({}, S.settings), sound: S.sound };
    S = Object.assign(defaultState(), keep);
    shownScores = null;
    save();
    render();
  }

  function confetti() {
    const colors = ['#D4A843', '#5B8CA8', '#5BA88C', '#F0EBE0', '#C75B5B'];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (2.4 + Math.random() * 2.2) + 's';
      c.style.animationDelay = (Math.random() * 0.8) + 's';
      c.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      document.body.append(c);
      setTimeout(() => c.remove(), 6000);
    }
  }

  /* ================= Переименование команд ================= */

  document.querySelectorAll('.team-name').forEach(el => {
    el.addEventListener('click', () => {
      if (el.getAttribute('contenteditable') === 'true') return;
      el.setAttribute('contenteditable', 'true');
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    });
    const commit = () => {
      if (el.getAttribute('contenteditable') !== 'true') return;
      el.removeAttribute('contenteditable');
      const i = Number(el.dataset.team);
      const v = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 24);
      S.teams[i] = v || S.teams[i];
      save();
      render();
    };
    el.addEventListener('blur', commit);
    el.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
      if (e.key === 'Escape') { el.textContent = S.teams[Number(el.dataset.team)]; el.blur(); }
    });
  });

  [0, 1].forEach(i => {
    $('name-' + i).addEventListener('input', e => {
      S.teams[i] = e.target.value.trim() || 'Команда ' + (i + 1);
      save();
      renderTopbar();
    });
  });

  /* ================= Кнопки ================= */

  document.querySelectorAll('.seg').forEach(seg => {
    seg.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const key = seg.dataset.setting;
      const v = b.dataset.value;
      S.settings[key] = key === 'level' ? v : Number(v);
      save();
      render();
    });
  });

  function onClick(id, fn) {
    $(id).addEventListener('click', e => {
      fn();
      e.currentTarget.blur();   // чтобы Space/Enter не «нажимали» кнопку повторно
    });
  }

  onClick('btn-begin', beginGame);
  onClick('btn-start', startRound);
  onClick('btn-ok', () => mark(true));
  onClick('btn-skip', () => mark(false));
  onClick('btn-pause', togglePause);
  onClick('btn-last-yes', () => lastWord(true));
  onClick('btn-last-no', () => lastWord(false));
  onClick('btn-next', nextTurn);
  onClick('btn-finish', () => {
    if (confirm('Завершить игру и показать итоги?')) endGame();
  });
  onClick('btn-new', newGame);
  onClick('btn-sound', toggleSound);
  onClick('btn-full', toggleFullscreen);
  onClick('btn-reset', () => {
    if (S.phase === 'setup' || confirm('Сбросить игру? Счёт обнулится.')) newGame();
  });

  function toggleSound() {
    S.sound = !S.sound;
    save();
    render();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      (document.documentElement.requestFullscreen || function () {}).call(document.documentElement);
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }

  /* ================= Горячие клавиши ================= */

  document.addEventListener('keydown', e => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.isContentEditable)) {
      if (e.key === 'Enter' && S.phase === 'setup') { e.preventDefault(); t.blur(); beginGame(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    const code = e.code;
    let handled = true;

    if (code === 'KeyF') toggleFullscreen();
    else if (code === 'KeyM') toggleSound();
    else if (S.phase === 'setup' && k === 'Enter') beginGame();
    else if (S.phase === 'ready' && k === 'Enter') startRound();
    else if (S.phase === 'playing') {
      if (k === ' ' || k === 'ArrowRight') mark(true);
      else if (k === 'ArrowLeft' || code === 'KeyS') mark(false);
      else if (code === 'KeyP') togglePause();
      else handled = false;
    } else if (S.phase === 'last') {
      if (k === ' ' || k === 'ArrowRight' || k === 'Enter') lastWord(true);
      else if (k === 'ArrowLeft' || code === 'KeyS') lastWord(false);
      else handled = false;
    } else if (S.phase === 'summary' && k === 'Enter') nextTurn();
    else if (S.phase === 'over' && k === 'Enter') {
      // защита от случайного двойного Enter сразу после итогов
      if (Date.now() - overAt > 1500) newGame();
    }
    else handled = false;

    if (handled) e.preventDefault();
  });

  /* ================= Старт ================= */

  render();
  if (S.phase === 'playing') {
    // восстановление после рефреша: раунд на паузе, слово скрыто
    if (!S.paused) startTicker();
  }
  // для отладки в консоли
  window.__obyasni = { get state() { return S; }, WORDS: WORDS };
})();
