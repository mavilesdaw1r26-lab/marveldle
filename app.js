/* Marveldle - game logic. Plain script (no modules) so it runs over file:// */
(function (global) {
  'use strict';

  /* =====================================================================
   *  CORE (pure logic, no DOM): comparison, daily seed, search, sharing
   * ===================================================================== */
  var MODES = ['classic', 'quote', 'weapon', 'emoji'];
  var START_UTC = Date.UTC(2026, 0, 1);      // puzzle #1
  var DAY_MS = 86400000;
  var MAX_SHARE_ROWS = 5;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function dayNumber(date) {
    var d = date || new Date();
    return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - START_UTC) / DAY_MS);
  }

  function keyFromDay(n) {
    var d = new Date(START_UTC + n * DAY_MS);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  function dateKey(date) { return keyFromDay(dayNumber(date)); }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rawIndex(day, mode, n) {
    var m = Math.max(0, MODES.indexOf(mode));
    var rnd = mulberry32((day + 100000) * 7919 + (m + 1) * 104729 + 12345);
    rnd(); rnd();
    return Math.floor(rnd() * n);
  }

  // Deterministic daily index; never the same character on two consecutive days.
  function dailyIndex(day, mode, n) {
    var cur = rawIndex(day, mode, n);
    var prevRaw = rawIndex(day - 1, mode, n);
    var prevPrevRaw = rawIndex(day - 2, mode, n);
    var prev = (prevRaw === prevPrevRaw) ? (prevRaw + 1) % n : prevRaw;
    return cur === prev ? (cur + 1) % n : cur;
  }

  // Compare two value sets (by canonical key): exact / partial / none
  function compareSets(a, b) {
    var common = 0, i;
    for (i = 0; i < a.length; i++) if (b.indexOf(a[i]) !== -1) common++;
    if (common === a.length && common === b.length) return 'green';
    return common > 0 ? 'orange' : 'red';
  }

  function compareAttrs(guess, target) {
    var res = {
      gender: guess.gender.key === target.gender.key ? 'green' : 'red',
      species: compareSets(guess.species.keys, target.species.keys),
      alignment: guess.alignment.key === target.alignment.key ? 'green' : 'red',
      weapon: compareSets(guess.weapon.keys, target.weapon.keys),
      affiliation: compareSets(guess.affiliation.keys, target.affiliation.keys),
      movie: 'green',
      movieDir: null,
      win: guess.id === target.id
    };
    var g = guess.firstMovie.order, t = target.firstMovie.order;
    if (g !== t) {
      res.movie = 'red';
      res.movieDir = t > g ? 'up' : 'down';   // target is later (up) / earlier (down)
    }
    return res;
  }

  function normalize(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function searchCharacters(list, query, excludeIds) {
    var q = normalize(query);
    var ex = excludeIds || [];
    var starts = [], contains = [];
    list.forEach(function (c) {
      if (ex.indexOf(c.id) !== -1) return;
      var names = [normalize(c.name.es), normalize(c.name.en)];
      if (c.alias) names.push(normalize(c.alias.es), normalize(c.alias.en));
      if (!q) { starts.push(c); return; }
      var s = false, k = false;
      names.forEach(function (n) {
        if (n.indexOf(q) === 0 || n.indexOf(' ' + q) !== -1) s = true;
        else if (n.indexOf(q) !== -1) k = true;
      });
      if (s) starts.push(c); else if (k) contains.push(c);
    });
    var byName = function (lang) {
      return function (a, b) { return a.name[lang] < b.name[lang] ? -1 : 1; };
    };
    return starts.sort(byName('en')).concat(contains.sort(byName('en')));
  }

  function squareFor(status, dir) {
    if (status === 'green') return '🟩';
    if (status === 'orange') return '🟧';
    if (dir) return dir === 'up' ? '⬆️' : '⬇️';
    return '🟥';
  }

  // Rows for the share card. classic: 6 attribute squares per guess; others: single square.
  function shareRows(mode, guessResults) {
    var rows = [];
    guessResults.forEach(function (r) {
      if (mode === 'classic') {
        rows.push([
          { s: r.gender }, { s: r.species }, { s: r.alignment },
          { s: r.weapon }, { s: r.affiliation }, { s: r.movie, dir: r.movieDir }
        ]);
      } else {
        rows.push([{ s: r.win ? 'green' : 'red' }]);
      }
    });
    return rows;
  }

  function buildShareText(opts) {
    // opts: {t, mode, modeName, tries, puzzle, infinite, rows, url}
    var t = opts.t;
    var head = opts.infinite
      ? t('shareFoundInfinite', { mode: opts.modeName, tries: opts.tries })
      : t('shareFound', { n: opts.puzzle, mode: opts.modeName, tries: opts.tries });
    var lines = [head, '🛡️'];
    var rows = opts.rows;
    var shown, extra = 0;
    if (opts.mode === 'classic') {
      shown = rows.slice(-MAX_SHARE_ROWS);
      extra = rows.length - shown.length;
      shown.forEach(function (row) {
        lines.push(row.map(function (c) { return squareFor(c.s, c.dir); }).join(''));
      });
    } else {
      var flat = rows.map(function (r) { return squareFor(r[0].s); });
      for (var i = 0; i < flat.length; i += 10) lines.push(flat.slice(i, i + 10).join(''));
    }
    if (extra > 0) lines.push('➕ ' + extra + ' ' + t('shareMore'));
    if (opts.url) lines.push(opts.url);
    return lines.join('\n');
  }

  function playedCount(day, mode, now) {
    var m = Math.max(0, MODES.indexOf(mode));
    var base = 6000 + Math.floor(mulberry32(day * 31 + m * 977 + 7)() * 14000);
    var d = now || new Date();
    var startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var frac = Math.min(1, Math.max(0, (d.getTime() - startOfDay) / DAY_MS));
    return Math.floor(base * (0.2 + 0.8 * frac));
  }

  function effectiveStreak(streak, todayKey) {
    if (!streak || !streak.last) return 0;
    var d = streak.last.split('-');
    var lastDay = Math.floor((Date.UTC(+d[0], +d[1] - 1, +d[2]) - START_UTC) / DAY_MS);
    var t = todayKey.split('-');
    var today = Math.floor((Date.UTC(+t[0], +t[1] - 1, +t[2]) - START_UTC) / DAY_MS);
    return (today - lastDay <= 1) ? streak.cur : 0;
  }

  function applyWinToStreak(streak, todayKey) {
    var s = { cur: streak.cur || 0, max: streak.max || 0, last: streak.last || null };
    if (s.last === todayKey) return s;
    var eff = effectiveStreak(s, todayKey);
    s.cur = (s.last && eff > 0) ? s.cur + 1 : 1;
    s.last = todayKey;
    s.max = Math.max(s.max, s.cur);
    return s;
  }

  global.MarveldleCore = {
    MODES: MODES, dayNumber: dayNumber, dateKey: dateKey, keyFromDay: keyFromDay,
    mulberry32: mulberry32, dailyIndex: dailyIndex, compareSets: compareSets,
    compareAttrs: compareAttrs, normalize: normalize, searchCharacters: searchCharacters,
    shareRows: shareRows, buildShareText: buildShareText, playedCount: playedCount,
    effectiveStreak: effectiveStreak, applyWinToStreak: applyWinToStreak
  };

  /* =====================================================================
   *  UI / GAME STATE (needs DOM)
   * ===================================================================== */
  var doc = global.document;
  if (!doc || !doc.getElementById('app')) return;
  if (!global.CHARACTERS || !global.i18n) {
    if (global.console) global.console.error('[Marveldle] i18n.js / characters.js did not load before app.js');
    return;
  }

  var CHARS = global.CHARACTERS;
  var byId = {};
  CHARS.forEach(function (c) { byId[c.id] = c; });
  var t = function (k, v) { return global.i18n.t(k, v); };
  var STORE_KEY = 'marveldle:v1';
  var FLIP_MS = 420;            // delay between each revealed cell
  var CELLS = 7;

  var REQUIRED_IDS = [
    'app', 'btn-settings', 'btn-lang', 'lang-flag', 'lang-code', 'mode-nav', 'btn-infinite',
    'btn-stats', 'btn-streak', 'streak-count', 'btn-history', 'btn-help',
    'prompt-card', 'prompt-title', 'prompt-sub', 'infinite-bar', 'btn-newgame', 'clue',
    'search-section', 'guess-form', 'guess-input', 'btn-submit', 'suggest',
    'played-count', 'yesterday', 'results', 'victory',
    'modal', 'modal-title', 'modal-body', 'modal-close'
  ];
  var el = {};
  REQUIRED_IDS.forEach(function (id) { el[id] = doc.getElementById(id); });

  /* ---------- persistence ---------- */
  function defaults() {
    return {
      v: 1, lang: 'es', anim: true,
      streak: { cur: 0, max: 0, last: null },
      history: [],
      daily: { date: null, modes: {} }
    };
  }

  function load() {
    var s = defaults();
    try {
      var raw = global.localStorage.getItem(STORE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          s.lang = p.lang === 'en' ? 'en' : 'es';
          s.anim = p.anim !== false;
          if (p.streak) s.streak = { cur: +p.streak.cur || 0, max: +p.streak.max || 0, last: p.streak.last || null };
          if (Array.isArray(p.history)) s.history = p.history;
          if (p.daily && p.daily.modes) s.daily = p.daily;
        }
      }
    } catch (e) { /* storage unavailable: play in memory */ }
    return s;
  }

  var store = load();
  function save() {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ }
  }

  /* ---------- runtime state ---------- */
  var mode = 'classic';
  var infinite = { on: false, games: {} };   // games[mode] = {target, guesses, won}
  var busy = false;
  var revealTimer = null;
  var suggestItems = [];
  var suggestIdx = -1;
  var suggestQuery = null;
  var today = dayNumber();

  function ensureToday() {
    var n = dayNumber();
    var key = keyFromDay(n);
    if (store.daily.date !== key) {
      store.daily = { date: key, modes: {} };
      save();
    }
    today = n;
  }

  function dailyTarget(m, day) { return CHARS[dailyIndex(day, m, CHARS.length)]; }

  function randomTarget(prevId) {
    var c;
    do { c = CHARS[Math.floor(Math.random() * CHARS.length)]; } while (c.id === prevId && CHARS.length > 1);
    return c;
  }

  // Current game for the active mode (daily or infinite)
  function game(m) {
    m = m || mode;
    if (infinite.on) {
      if (!infinite.games[m]) infinite.games[m] = { target: randomTarget().id, guesses: [], won: false };
      return infinite.games[m];
    }
    ensureToday();
    var d = store.daily.modes[m];
    if (!d) d = store.daily.modes[m] = { target: dailyTarget(m, today).id, guesses: [], won: false };
    return d;
  }

  /* ---------- DOM helpers ---------- */
  function h(tag, props) {
    var n = doc.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'on') Object.keys(v).forEach(function (ev) { n.addEventListener(ev, v[ev]); });
      else n.setAttribute(k, v);
    });
    var add = function (c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) { c.forEach(add); return; }
      n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    };
    for (var i = 2; i < arguments.length; i++) add(arguments[i]);
    return n;
  }

  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  function fallbackSrc(c) {
    var ini = (c.name.en.replace(/[^A-Za-z]/g, '').slice(0, 2) || '?').toUpperCase();
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#10263a"/>' +
      '<circle cx="50" cy="38" r="18" fill="#2c4a63"/><path d="M14 100c0-24 16-38 36-38s36 14 36 38z" fill="#2c4a63"/>' +
      '<text x="50" y="94" font-size="20" font-family="Arial" font-weight="700" fill="#c8a24a" text-anchor="middle">' + ini + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function portrait(c, cls) {
    var img = h('img', { class: cls || 'portrait', alt: c.name[global.i18n.lang], src: c.image, loading: 'lazy', draggable: 'false' });
    img.onerror = function () { img.onerror = null; img.src = fallbackSrc(c); };
    return img;
  }

  function lang() { return global.i18n.lang; }
  function modeName(m) { return t('mode' + m.charAt(0).toUpperCase() + m.slice(1)); }

  var FLAGS = {
    es: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/></svg>',
    en: '<svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#012169"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="8"/></svg>'
  };

  /* ---------- renderers ---------- */
  function renderHeader() {
    ensureToday();
    el['lang-flag'].innerHTML = FLAGS[lang()];
    el['lang-code'].textContent = lang().toUpperCase();
    var btns = doc.querySelectorAll('.mode-btn[data-mode]');
    for (var i = 0; i < btns.length; i++) {
      var m = btns[i].getAttribute('data-mode');
      btns[i].classList.toggle('active', m === mode);
      var done = !infinite.on && store.daily.modes[m] && store.daily.modes[m].won;
      btns[i].classList.toggle('done', !!done);
      btns[i].setAttribute('title', modeName(m));
      btns[i].setAttribute('aria-label', modeName(m));
      btns[i].setAttribute('aria-pressed', m === mode ? 'true' : 'false');
    }
    el['btn-infinite'].classList.toggle('active', infinite.on);
    el['btn-infinite'].setAttribute('aria-pressed', infinite.on ? 'true' : 'false');
    el['btn-infinite'].setAttribute('title', t('modeInfinite'));
    el['btn-infinite'].setAttribute('aria-label', t('modeInfinite'));
    ensureToday();
    el['streak-count'].textContent = String(effectiveStreak(store.streak, keyFromDay(today)));
    el['infinite-bar'].hidden = !infinite.on;
  }

  function renderPrompt() {
    var title, sub;
    if (mode === 'classic') {
      title = infinite.on ? 'promptTitleInfinite' : 'promptTitle';
      sub = infinite.on ? 'promptSubInfinite' : 'promptSub';
    } else {
      title = 'prompt' + mode.charAt(0).toUpperCase() + mode.slice(1) + 'Title';
      sub = infinite.on ? 'promptSubInfinite' : 'prompt' + mode.charAt(0).toUpperCase() + mode.slice(1) + 'Sub';
    }
    el['prompt-title'].textContent = t(title);
    el['prompt-sub'].textContent = t(sub);
  }

  function splitGraphemes(str) {
    if (global.Intl && Intl.Segmenter) {
      var seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      return Array.from(seg.segment(str), function (s) { return s.segment; });
    }
    return Array.from(str);
  }

  function renderClue() {
    var g = game();
    var c = byId[g.target];
    var box = el.clue;
    clear(box);
    box.className = 'clue';
    if (mode === 'classic') { box.hidden = true; return; }
    box.hidden = false;
    box.classList.add('clue-' + mode);
    if (mode === 'quote') {
      box.appendChild(h('div', { class: 'clue-mark', text: '“' }));
      box.appendChild(h('div', { class: 'clue-text', text: c.quote[lang()] }));
    } else if (mode === 'weapon') {
      box.appendChild(h('div', { class: 'clue-icon', text: '⚔️' }));
      box.appendChild(h('div', { class: 'clue-text', text: c.signature[lang()] }));
    } else {
      var parts = splitGraphemes(c.emojis);
      var shown = g.won ? parts.length : Math.min(parts.length, 2 + g.guesses.length);
      var wrap = h('div', { class: 'clue-emojis' });
      parts.forEach(function (p, i) {
        wrap.appendChild(h('span', { class: 'emoji' + (i < shown ? '' : ' hidden-emoji'), text: i < shown ? p : '?' }));
      });
      box.appendChild(wrap);
    }
  }

  function renderMeta() {
    var daily = !infinite.on;
    el['played-count'].hidden = !daily;
    el.yesterday.hidden = !daily;
    if (!daily) return;
    var n = playedCount(today, mode, new Date());
    clear(el['played-count']);
    var parts = t('guessedCount', { n: '\u0000' }).split('\u0000');
    el['played-count'].appendChild(doc.createTextNode(parts[0]));
    el['played-count'].appendChild(h('span', { class: 'count-num', text: n.toLocaleString(lang() === 'es' ? 'es-ES' : 'en-US') }));
    el['played-count'].appendChild(doc.createTextNode(parts[1] || ''));
    var y = dailyTarget(mode, today - 1);
    clear(el.yesterday);
    el.yesterday.appendChild(doc.createTextNode(t('yesterdayWas') + ' '));
    el.yesterday.appendChild(h('span', { class: 'yesterday-num', text: '#' + today + ' ' }));
    el.yesterday.appendChild(h('span', { class: 'yesterday-name', text: y.name[lang()] }));
  }

  function attrValues(c, key) { return c[key][lang()]; }

  function cell(status, inner, delayIdx, reveal, extraClass) {
    var face = h('div', { class: 'cell-face cell-front ' + status + (extraClass ? ' ' + extraClass : '') }, inner);
    var back = h('div', { class: 'cell-face cell-back' });
    var wrap = h('div', { class: 'cell-inner' }, face, back);
    var c = h('div', { class: 'cell' + (reveal ? ' reveal' : '') }, wrap);
    if (reveal) c.style.animationDelay = (delayIdx * FLIP_MS) + 'ms';
    if (reveal) wrap.style.animationDelay = (delayIdx * FLIP_MS) + 'ms';
    return c;
  }

  function textCell(lines, status, idx, reveal, arrow) {
    var inner = [];
    if (arrow) inner.push(h('span', { class: 'arrow ' + arrow, 'aria-hidden': 'true', text: arrow === 'up' ? '▲' : '▼' }));
    var txt = h('div', { class: 'cell-text' });
    lines.forEach(function (l) { txt.appendChild(h('span', { class: 'cell-line', text: l })); });
    inner.push(txt);
    var node = cell(status, inner, idx, reveal);
    if (arrow) node.setAttribute('title', t(arrow === 'up' ? 'laterArrow' : 'earlierArrow'));
    return node;
  }

  function renderClassicGrid(g, reveal) {
    var target = byId[g.target];
    var heads = ['attrCharacter', 'attrGender', 'attrSpecies', 'attrAlignment', 'attrWeapon', 'attrAffiliation', 'attrFirstMovie'];
    var grid = h('div', { class: 'grid' });
    var head = h('div', { class: 'grid-row grid-head' });
    heads.forEach(function (k) { head.appendChild(h('div', { class: 'cell-head', text: t(k) })); });
    grid.appendChild(head);

    for (var i = g.guesses.length - 1; i >= 0; i--) {
      var c = byId[g.guesses[i]];
      var r = compareAttrs(c, target);
      var isNew = reveal && i === g.guesses.length - 1;
      var row = h('div', { class: 'grid-row' });
      row.appendChild(cell('portrait-cell', portrait(c), 0, isNew));
      row.appendChild(textCell([attrValues(c, 'gender')], r.gender, 1, isNew));
      row.appendChild(textCell(attrValues(c, 'species'), r.species, 2, isNew));
      row.appendChild(textCell([attrValues(c, 'alignment')], r.alignment, 3, isNew));
      row.appendChild(textCell(attrValues(c, 'weapon'), r.weapon, 4, isNew));
      row.appendChild(textCell(attrValues(c, 'affiliation'), r.affiliation, 5, isNew));
      row.appendChild(textCell([c.firstMovie[lang()], String(c.firstMovie.year)], r.movie, 6, isNew, r.movieDir));
      row.setAttribute('aria-label', t('attemptN', { n: i + 1 }) + ': ' + c.name[lang()]);
      grid.appendChild(row);
    }
    el.results.appendChild(h('div', { class: 'grid-scroll' }, grid));
  }

  function renderSimpleList(g, reveal) {
    var list = h('div', { class: 'simple-list' });
    for (var i = g.guesses.length - 1; i >= 0; i--) {
      var c = byId[g.guesses[i]];
      var ok = c.id === g.target;
      var isNew = reveal && i === g.guesses.length - 1;
      var row = h('div', { class: 'simple-row' + (isNew ? ' reveal-row' : '') + (ok ? ' ok' : ' bad') },
        h('div', { class: 'simple-portrait' }, portrait(c)),
        h('div', { class: 'simple-name', text: c.name[lang()] }),
        h('div', { class: 'simple-chip', text: ok ? '✔' : '✘' }));
      list.appendChild(row);
    }
    el.results.appendChild(list);
  }

  function renderResults(reveal) {
    clear(el.results);
    var g = game();
    if (!g.guesses.length) return;
    if (mode === 'classic') renderClassicGrid(g, reveal);
    else renderSimpleList(g, reveal);
  }

  function resultsFor(g) {
    var target = byId[g.target];
    return g.guesses.map(function (id) { return compareAttrs(byId[id], target); });
  }

  function miniGrid(rows) {
    var shown = mode === 'classic' ? rows.slice(-MAX_SHARE_ROWS) : rows;
    var grid = h('div', { class: 'mini-grid ' + (mode === 'classic' ? 'mini-classic' : 'mini-simple') });
    var perRow = mode === 'classic' ? 0 : 10;
    if (mode === 'classic') {
      shown.forEach(function (row) {
        var line = h('div', { class: 'mini-row' });
        row.forEach(function (c) {
          var sq = h('span', { class: 'sq ' + c.s });
          if (c.dir) sq.appendChild(h('i', { class: 'sq-arrow', text: c.dir === 'up' ? '▲' : '▼' }));
          line.appendChild(sq);
        });
        grid.appendChild(line);
      });
    } else {
      var line = null;
      shown.forEach(function (row, i) {
        if (i % perRow === 0) { line = h('div', { class: 'mini-row' }); grid.appendChild(line); }
        line.appendChild(h('span', { class: 'sq ' + row[0].s }));
      });
    }
    return grid;
  }

  function copyText(text) {
    return new Promise(function (resolve, reject) {
      if (global.navigator.clipboard && global.isSecureContext) {
        global.navigator.clipboard.writeText(text).then(resolve, function () { fallbackCopy(); });
      } else { fallbackCopy(); }
      function fallbackCopy() {
        var ta = h('textarea', { class: 'sr-copy', readonly: 'readonly' });
        ta.value = text;
        doc.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
        doc.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      }
    });
  }

  var countdownEl = null;
  function fmtCountdown() {
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    var s = Math.max(0, Math.floor((next - now) / 1000));
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60);
  }

  function nextModeOf(m) {
    var i = MODES.indexOf(m);
    return i < MODES.length - 1 ? MODES[i + 1] : null;
  }

  function modeIcon(m) {
    return { classic: '?', quote: '❝', weapon: '⚔', emoji: '☺' }[m];
  }

  function renderVictory() {
    clear(el.victory);
    countdownEl = null;
    var g = game();
    var won = g.won && !busy;
    el.victory.hidden = !won;
    el['search-section'].hidden = g.won;
    if (!won) return;
    var c = byId[g.target];
    var tries = g.guesses.length;

    var cardTop = h('section', { class: 'victory-card' });
    cardTop.appendChild(h('h2', { class: 'victory-title', text: t('victory') }));
    cardTop.appendChild(h('div', { class: 'victory-char' }, portrait(c, 'portrait victory-portrait'),
      h('div', { class: 'victory-char-text' },
        h('small', { text: t('youGuessed') }),
        h('strong', { text: c.name[lang()] }))));
    var nth = infinite.on ? t('youAreNthInfinite')
      : t('youAreNth', { n: (playedCount(today, mode, new Date()) + 1).toLocaleString(lang() === 'es' ? 'es-ES' : 'en-US') });
    cardTop.appendChild(h('p', { class: 'victory-line', text: nth }));
    cardTop.appendChild(h('p', { class: 'victory-line' }, t('attemptsCount') + ' ', h('b', { class: 'tries', text: String(tries) })));
    cardTop.appendChild(h('button', { type: 'button', class: 'btn-small', on: { click: openStats } },
      h('span', { class: 'ico', text: '▮' }), ' ' + t('statistics')));

    if (!infinite.on) {
      countdownEl = h('div', { class: 'countdown', text: fmtCountdown() });
      cardTop.appendChild(h('div', { class: 'next-box' },
        h('div', { class: 'next-label', text: t('nextChar') }), countdownEl,
        h('div', { class: 'next-tz', text: t('timezoneNote') })));
    }

    var nm = nextModeOf(mode);
    var nextBtn;
    cardTop.appendChild(h('hr', { class: 'sep' }));
    if (nm) {
      cardTop.appendChild(h('div', { class: 'next-mode-label', text: t('nextMode') }));
      nextBtn = h('button', { type: 'button', class: 'next-mode', on: { click: function () { setMode(nm); } } },
        h('span', { class: 'next-mode-ico', text: modeIcon(nm) }),
        h('span', { class: 'next-mode-text' }, h('strong', { text: modeName(nm) }), h('small', { text: t('mode' + nm.charAt(0).toUpperCase() + nm.slice(1) + 'Desc') })));
    } else {
      cardTop.appendChild(h('div', { class: 'next-mode-label', text: t('allDone') }));
      nextBtn = h('button', { type: 'button', class: 'next-mode', on: { click: function () { setMode('classic'); } } },
        h('span', { class: 'next-mode-ico', text: modeIcon('classic') }),
        h('span', { class: 'next-mode-text' }, h('strong', { text: t('goClassic') })));
    }
    cardTop.appendChild(nextBtn);
    var dots = h('div', { class: 'mini-modes' });
    MODES.forEach(function (m) {
      var d = !infinite.on && store.daily.modes[m] && store.daily.modes[m].won;
      dots.appendChild(h('span', { class: 'mini-mode' + (m === mode ? ' current' : '') + (d ? ' done' : ''), text: modeIcon(m) }));
    });
    cardTop.appendChild(dots);

    // share card
    var results = resultsFor(g);
    var rows = shareRows(mode, results);
    var url = /^https?:/.test(global.location.protocol) ? global.location.origin + global.location.pathname : '';
    var shareText = buildShareText({
      t: t, mode: mode, modeName: modeName(mode).toLowerCase(), tries: tries,
      puzzle: today + 1, infinite: infinite.on, rows: rows, url: url
    });
    var card = h('section', { class: 'share-card' });
    card.appendChild(h('p', { class: 'share-head', text: shareText.split('\n')[0] }));
    card.appendChild(h('div', { class: 'share-swords', text: '🛡️' }));
    card.appendChild(miniGrid(rows));
    if (mode === 'classic' && rows.length > MAX_SHARE_ROWS) {
      card.appendChild(h('div', { class: 'share-more' }, h('b', { class: 'plus', text: '+' }),
        h('span', { class: 'more-num', text: String(rows.length - MAX_SHARE_ROWS) }), ' ' + t('shareMore')));
    }
    if (url) card.appendChild(h('div', { class: 'share-url', text: url }));
    var copyBtn = h('button', { type: 'button', class: 'btn-copy' }, h('span', { class: 'ico', text: '⧉' }), ' ');
    var copyLbl = h('span', { text: t('copy') });
    copyBtn.appendChild(copyLbl);
    copyBtn.addEventListener('click', function () {
      copyText(shareText).then(function () { copyLbl.textContent = t('copied'); }, function () { copyLbl.textContent = t('shareFailed'); });
      global.setTimeout(function () { copyLbl.textContent = t('copy'); }, 1800);
    });
    var shareBtn = h('button', { type: 'button', class: 'btn-share' }, h('span', { class: 'ico', text: '↗' }), ' ' + t('share'));
    shareBtn.addEventListener('click', function () {
      if (global.navigator.share) {
        global.navigator.share({ text: shareText }).catch(function () { /* cancelled */ });
      } else {
        global.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText), '_blank', 'noopener');
      }
    });
    card.appendChild(h('div', { class: 'share-actions' }, copyBtn, shareBtn));

    el.victory.appendChild(cardTop);
    el.victory.appendChild(card);
  }

  function renderAll(opts) {
    opts = opts || {};
    ensureToday();
    renderHeader();
    renderPrompt();
    renderClue();
    renderMeta();
    renderResults(!!opts.reveal);
    renderVictory();
    el['guess-input'].setAttribute('placeholder', t('placeholder'));
  }

  /* ---------- autocomplete ---------- */
  function hideSuggest() {
    el.suggest.hidden = true;
    el['guess-input'].setAttribute('aria-expanded', 'false');
    suggestIdx = -1;
  }

  function highlight(i) {
    var items = el.suggest.querySelectorAll('li.suggest-item');
    suggestIdx = i;
    for (var k = 0; k < items.length; k++) items[k].classList.toggle('active', k === i);
    if (items[i] && items[i].scrollIntoView) items[i].scrollIntoView({ block: 'nearest' });
  }

  function showSuggest() {
    var g = game();
    if (g.won) { hideSuggest(); return; }
    suggestQuery = el['guess-input'].value;
    suggestItems = searchCharacters(CHARS, suggestQuery, g.guesses);
    clear(el.suggest);
    if (!suggestItems.length) {
      el.suggest.appendChild(h('li', { class: 'suggest-empty', text: t('noResults') }));
    }
    suggestItems.forEach(function (c, i) {
      var li = h('li', { class: 'suggest-item', role: 'option' },
        portrait(c, 'portrait suggest-thumb'), h('span', { class: 'suggest-name', text: c.name[lang()] }),
        h('span', { class: 'suggest-alias', text: c.alias ? c.alias[lang()] : '' }));
      li.addEventListener('mousedown', function (e) { e.preventDefault(); submitGuess(c.id); });
      li.addEventListener('mousemove', function (e) {
        if (!e.movementX && !e.movementY) return;   // synthetic move: list rendered under a still cursor
        if (suggestIdx !== i) highlight(i);
      });
      el.suggest.appendChild(li);
    });
    el.suggest.hidden = false;
    el['guess-input'].setAttribute('aria-expanded', 'true');
    suggestIdx = suggestItems.length ? 0 : -1;
    highlight(suggestIdx);
  }

  /* ---------- game actions ---------- */
  function recordWin(g) {
    if (infinite.on) return;
    var key = keyFromDay(today);
    store.history.push({ date: key, day: today, mode: mode, tries: g.guesses.length, id: g.target });
    store.streak = applyWinToStreak(store.streak, key);
  }

  function submitGuess(id) {
    if (busy || !byId[id]) return false;
    var g = game();
    if (g.won || g.guesses.indexOf(id) !== -1) return false;
    g.guesses.push(id);
    var win = (id === g.target);
    if (win) { g.won = true; recordWin(g); }
    if (!infinite.on) save();
    el['guess-input'].value = '';
    hideSuggest();
    var animate = store.anim && mode === 'classic';
    if (win && animate) {
      busy = true;
      global.clearTimeout(revealTimer);
      revealTimer = global.setTimeout(function () { busy = false; renderAll(); }, CELLS * FLIP_MS + 500);
    }
    renderAll({ reveal: animate });
    return true;
  }

  function submitFromInput() {
    if (suggestItems.length === 0 || el.suggest.hidden || suggestQuery !== el['guess-input'].value) {
      suggestQuery = el['guess-input'].value;
      suggestItems = searchCharacters(CHARS, el['guess-input'].value, game().guesses);
      suggestIdx = suggestItems.length ? 0 : -1;
    }
    var q = normalize(el['guess-input'].value);
    var exact = suggestItems.filter(function (c) { return normalize(c.name.es) === q || normalize(c.name.en) === q; })[0];
    var pick = exact || suggestItems[Math.max(0, suggestIdx)];
    if (pick && q) return submitGuess(pick.id);
    el['guess-form'].classList.remove('shake');
    void el['guess-form'].offsetWidth;
    el['guess-form'].classList.add('shake');
    return false;
  }

  function setMode(m) {
    if (MODES.indexOf(m) === -1) return;
    mode = m;
    busy = false;
    global.clearTimeout(revealTimer);
    hideSuggest();
    el['guess-input'].value = '';
    renderAll();
  }

  function toggleInfinite() {
    infinite.on = !infinite.on;
    busy = false;
    global.clearTimeout(revealTimer);
    hideSuggest();
    renderAll();
  }

  function newInfiniteGame() {
    var prev = infinite.games[mode] ? infinite.games[mode].target : null;
    infinite.games[mode] = { target: randomTarget(prev).id, guesses: [], won: false };
    busy = false;
    renderAll();
  }

  function setLanguage(l) {
    global.i18n.setLang(l);
    store.lang = global.i18n.lang;
    save();
    global.i18n.apply(doc);
    renderAll();
    if (el.modal.classList.contains('open') && currentModal) currentModal();
  }

  /* ---------- modals ---------- */
  var currentModal = null;
  function openModal(titleKey, build) {
    currentModal = function () {
      el['modal-title'].textContent = t(titleKey);
      clear(el['modal-body']);
      build(el['modal-body']);
    };
    currentModal();
    el.modal.hidden = false;
    el.modal.classList.add('open');
    el['modal-close'].focus();
  }

  function closeModal() {
    el.modal.classList.remove('open');
    el.modal.hidden = true;
    currentModal = null;
  }

  function statBox(label, value) {
    return h('div', { class: 'stat-box' }, h('b', { text: String(value) }), h('span', { text: label }));
  }

  function openStats() {
    openModal('statsTitle', function (body) {
      var hist = store.history;
      var avg = hist.length ? (hist.reduce(function (a, x) { return a + x.tries; }, 0) / hist.length) : 0;
      ensureToday();
      body.appendChild(h('div', { class: 'stat-grid' },
        statBox(t('statPlayed'), hist.length),
        statBox(t('statAvg'), avg ? avg.toFixed(1) : '0'),
        statBox(t('statStreak'), effectiveStreak(store.streak, keyFromDay(today))),
        statBox(t('statMax'), store.streak.max)));
      body.appendChild(h('h3', { text: t('statByMode') }));
      var list = h('ul', { class: 'mode-stats' });
      MODES.forEach(function (m) {
        var n = hist.filter(function (x) { return x.mode === m; }).length;
        list.appendChild(h('li', {}, h('span', { text: modeName(m) }), h('b', { text: String(n) })));
      });
      body.appendChild(list);
    });
  }

  function openHistory() {
    openModal('historyTitle', function (body) {
      if (!store.history.length) { body.appendChild(h('p', { class: 'muted', text: t('historyEmpty') })); return; }
      var list = h('ul', { class: 'history-list' });
      store.history.slice().reverse().forEach(function (x) {
        var c = byId[x.id];
        list.appendChild(h('li', {},
          c ? portrait(c, 'portrait history-thumb') : null,
          h('span', { class: 'history-main' }, h('b', { text: c ? c.name[lang()] : '?' }),
            h('small', { text: x.date + ' · ' + modeName(x.mode) })),
          h('span', { class: 'history-tries', text: x.tries + ' ' + t('historyTries') })));
      });
      body.appendChild(list);
    });
  }

  function legendRow(cls, txt) {
    return h('li', {}, h('span', { class: 'sq ' + cls }), h('span', { text: txt }));
  }

  function openHelp() {
    openModal('helpTitle', function (body) {
      body.appendChild(h('p', { text: t('helpIntro') }));
      body.appendChild(h('ul', { class: 'legend' },
        legendRow('green', t('helpGreen')), legendRow('orange', t('helpOrange')), legendRow('red', t('helpRed'))));
      body.appendChild(h('p', { text: t('helpArrow') }));
      body.appendChild(h('p', { text: t('helpModes') }));
    });
  }

  function openSettings() {
    openModal('settingsTitle', function (body) {
      var langRow = h('div', { class: 'setting-row' }, h('span', { text: t('settingsLanguage') }));
      var seg = h('div', { class: 'seg' });
      ['es', 'en'].forEach(function (l) {
        seg.appendChild(h('button', {
          type: 'button', class: 'seg-btn' + (lang() === l ? ' active' : ''), 'data-lang': l,
          text: l === 'es' ? 'Español' : 'English', on: { click: function () { setLanguage(l); } }
        }));
      });
      langRow.appendChild(seg);
      body.appendChild(langRow);

      var animRow = h('div', { class: 'setting-row' }, h('span', { text: t('settingsAnimations') }));
      animRow.appendChild(h('button', {
        type: 'button', class: 'seg-btn toggle' + (store.anim ? ' active' : ''), id: 'toggle-anim',
        text: store.anim ? t('on') : t('off'),
        on: { click: function () { store.anim = !store.anim; save(); if (currentModal) currentModal(); } }
      }));
      body.appendChild(animRow);

      body.appendChild(h('div', { class: 'setting-row' },
        h('button', {
          type: 'button', class: 'btn-danger', id: 'btn-reset', text: t('settingsReset'),
          on: {
            click: function () {
              if (!global.confirm(t('settingsResetConfirm'))) return;
              store.history = []; store.streak = { cur: 0, max: 0, last: null };
              store.daily = { date: null, modes: {} };
              save();
              closeModal();
              renderAll();
            }
          }
        })));
    });
  }

  /* ---------- wiring ---------- */
  function wire() {
    // Each binding is isolated: one missing element or throwing handler can never kill the rest.
    function bind(target, ev, fn) {
      if (!target) { reportError('missing element for "' + ev + '" handler'); return; }
      target.addEventListener(ev, function (e) {
        try { fn(e); } catch (err) { reportError(err && err.message ? err.message : String(err)); }
      });
    }
    bind(el['btn-lang'], 'click', function () { setLanguage(lang() === 'es' ? 'en' : 'es'); });
    bind(el['btn-settings'], 'click', openSettings);
    bind(el['btn-stats'], 'click', openStats);
    bind(el['btn-streak'], 'click', openStats);
    bind(el['btn-history'], 'click', openHistory);
    bind(el['btn-help'], 'click', openHelp);
    bind(el['btn-infinite'], 'click', toggleInfinite);
    bind(el['btn-newgame'], 'click', newInfiniteGame);
    bind(el['modal-close'], 'click', closeModal);
    bind(el.modal, 'mousedown', function (e) { if (e.target === el.modal) closeModal(); });

    var btns = doc.querySelectorAll('.mode-btn[data-mode]');
    for (var i = 0; i < btns.length; i++) {
      bind(btns[i], 'click', function (e) { setMode(e.currentTarget.getAttribute('data-mode')); });
    }

    bind(el['guess-form'], 'submit', function (e) { e.preventDefault(); submitFromInput(); });
    bind(el['guess-input'], 'input', showSuggest);
    bind(el['guess-input'], 'focus', showSuggest);
    bind(el['guess-input'], 'click', function () { if (el.suggest.hidden) showSuggest(); });
    bind(el['guess-input'], 'blur', function () { global.setTimeout(hideSuggest, 120); });
    bind(el['guess-input'], 'keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();               // submit the highlighted (first by default) suggestion
        submitFromInput();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (el.suggest.hidden) { showSuggest(); return; }
        var n = suggestItems.length;
        if (!n) return;
        highlight((suggestIdx + (e.key === 'ArrowDown' ? 1 : -1) + n) % n);
      } else if (e.key === 'Escape') {
        hideSuggest();
      }
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.modal.hidden) closeModal(); });

    global.setInterval(function () {
      if (countdownEl) countdownEl.textContent = fmtCountdown();
      if (dayNumber() !== today) { busy = false; renderAll(); }
    }, 1000);
  }

  function init() {
    // wire first so the UI stays interactive even if a render step fails
    try { global.i18n.setLang(store.lang || 'es'); global.i18n.apply(doc); } catch (e) { reportError(e.message); }
    try { wire(); } catch (e) { reportError(e.message); }
    try { renderAll(); } catch (e) { reportError(e.message); }
  }

  function reportError(msg) {
    if (global.console) global.console.error('[Marveldle] ' + msg);
  }

  global.Marveldle = {
    REQUIRED_IDS: REQUIRED_IDS,
    init: init, setLanguage: setLanguage, setMode: setMode, submitGuess: submitGuess,
    toggleInfinite: toggleInfinite, newInfiniteGame: newInfiniteGame, openStats: openStats,
    openHistory: openHistory, openHelp: openHelp, openSettings: openSettings, closeModal: closeModal,
    game: game, store: function () { return store; }, mode: function () { return mode; },
    isBusy: function () { return busy; }, renderAll: renderAll
  };

  if (!global.__MARVELDLE_NO_AUTOINIT) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
