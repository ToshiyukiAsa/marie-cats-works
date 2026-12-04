/* Marie Cats Works game engine (MCW) — core
 * No build step, no external dependencies. Works from file:// (Windows wrapper) and http (itch.io etc).
 * A game page loads: mcw.css, mcw-core.js, one genre module, then its content.js which calls MCW.boot(config).
 */
(function () {
  'use strict';
  const MCW = (window.MCW = window.MCW || {});
  MCW.version = '1.0.0';
  MCW.genres = MCW.genres || {};

  /* ---------- icons (drawn SVG, stroke-based) ---------- */
  const P = {
    soundOn: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    soundOff: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    hint: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    restart: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
    star: '<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor" stroke="none"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    moves: '<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    next: '<path d="M9 6l6 6-6 6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    skip: '<path d="M5 5l8 7-8 7zM14 5l8 7-8 7z"/>',
    cat: '<path d="M4 20V9l3-5 3 4h4l3-4 3 5v11z"/><circle cx="9.5" cy="13" r="1" fill="currentColor"/><circle cx="14.5" cy="13" r="1" fill="currentColor"/><path d="M11 16.5h2"/>',
    puzzle: '<path d="M4 4h6v2a2 2 0 1 0 4 0V4h6v6h-2a2 2 0 1 0 0 4h2v6h-6v-2a2 2 0 1 0-4 0v2H4v-6h2a2 2 0 1 0 0-4H4z"/>',
    door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17"/><path d="M3 21h18"/><circle cx="15" cy="12" r="1" fill="currentColor"/>',
    ghost: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.5-2-2.3 2-2.2-2-2.2 2-2.3-2z"/><circle cx="9.5" cy="10.5" r="1.2" fill="currentColor"/><circle cx="14.5" cy="10.5" r="1.2" fill="currentColor"/>',
    broom: '<path d="M14 4l6 6M17 7l-7.5 7.5"/><path d="M9.5 14.5L4 20h7l2-3.5"/><path d="M8 16l2 2"/>',
    miss: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
  };
  MCW.icon = function (name, cls) {
    const body = P[name] || P.sparkle;
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  };
  MCW.genreIcon = { puzzle: 'puzzle', escape: 'door', spotdiff: 'search', story: 'ghost', task: 'broom' };

  /* ---------- helpers ---------- */
  const $ = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  MCW.el = $;
  MCW.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  MCW.rng = function (seed) { // mulberry32 — deterministic levels
    let a = (seed >>> 0) || 1;
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  MCW.chip = function (hud, icon) { // HUD counter chip; returns a setter
    const c = $('<span class="mcw-chip">' + MCW.icon(icon) + '<b></b></span>'); hud.appendChild(c);
    const b = c.querySelector('b'); return (v) => { b.textContent = v; };
  };
  MCW.clock = function (onTick) { // pausable stopwatch
    let acc = 0, since = performance.now(), paused = false, id = setInterval(() => onTick && onTick(get()), 250);
    function get() { return acc + (paused ? 0 : performance.now() - since); }
    return { get, pause(p) { if (p && !paused) { acc += performance.now() - since; paused = true; } else if (!p && paused) { since = performance.now(); paused = false; } }, stop() { clearInterval(id); } };
  };
  MCW.starsBy = (value, three, two) => (value <= three ? 3 : value <= two ? 2 : 1);
  MCW.fmtTime = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- storage (safe) ---------- */
  function store(id) {
    const key = 'mcw:' + id;
    let mem = {};
    function load() { try { const v = localStorage.getItem(key); if (v) mem = JSON.parse(v) || {}; } catch (e) { /* private mode etc. */ } return mem; }
    function save() { try { localStorage.setItem(key, JSON.stringify(mem)); } catch (e) { /* ignore */ } }
    load();
    return { get: (k, d) => (k in mem ? mem[k] : d), set: (k, v) => { mem[k] = v; save(); }, all: () => mem, reset: () => { mem = {}; save(); } };
  }

  /* ---------- audio (WebAudio synth, no files needed) ---------- */
  function makeAudio(getVol) {
    let ctx = null, master = null, amb = null;
    function ac() {
      if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.connect(ctx.destination); } catch (e) { return null; } }
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.value = getVol();
      return ctx;
    }
    function tone(f, dur, type, vol, slide, delay) {
      const c = ac(); if (!c || getVol() <= 0) return;
      const t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol, hp) {
      const c = ac(); if (!c || getVol() <= 0) return;
      const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      f.type = 'highpass'; f.frequency.value = hp || 800; s.buffer = b; g.gain.value = vol || 0.15;
      s.connect(f); f.connect(g); g.connect(master); s.start();
    }
    const fx = {
      click: () => tone(660, 0.06, 'triangle', 0.12),
      move: () => tone(420, 0.07, 'sine', 0.12, 1.3),
      pickup: () => { tone(520, 0.08, 'triangle', 0.15); tone(780, 0.12, 'triangle', 0.15, 1, 0.07); },
      good: () => { tone(660, 0.1, 'sine', 0.18); tone(990, 0.16, 'sine', 0.18, 1, 0.08); },
      bad: () => tone(200, 0.22, 'sawtooth', 0.1, 0.6),
      win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, 1, i * 0.1)),
      scrub: () => noise(0.06, 0.05, 2500),
      step: () => noise(0.09, 0.08, 300),
      scare: () => { noise(0.6, 0.35, 200); tone(90, 0.8, 'sawtooth', 0.25, 0.5); tone(1400, 0.5, 'square', 0.06, 0.4); },
      type: () => tone(1200 + Math.random() * 200, 0.02, 'square', 0.03)
    };
    return {
      play: (n) => { try { (fx[n] || fx.click)(); } catch (e) { /* ignore */ } },
      ambient: (on, kind) => { // low drone for horror/story atmosphere
        const c = ac(); if (!c) return;
        if (amb) { try { amb.forEach((o) => o.stop()); } catch (e) { /* ignore */ } amb = null; }
        if (!on || getVol() <= 0) return;
        const base = kind === 'calm' ? 110 : 55, g = c.createGain(); g.gain.value = 0.05; g.connect(master);
        amb = [base, base * 1.5 + 0.7].map((f) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(); return o; });
      },
      setVolume: () => { if (master) master.gain.value = getVol(); }
    };
  }

  /* ---------- engine strings ---------- */
  const STR = {
    ja: { start: 'はじめる', cont: 'つづきから', levels: 'ステージ選択', how: 'あそびかた', settings: '設定', sound: '音量',
      lang: '言語', theme: '画面', light: 'ライト', dark: 'ダーク', close: '閉じる', resume: 'つづける', restart: 'やり直す',
      menu: 'タイトルへ', clear: 'クリア！', next: '次へ', again: 'もう一度', paused: '一時停止', hint: 'ヒント',
      reset: 'セーブを消去', resetQ: '進行状況をすべて消去しますか？', yes: '消去する', no: 'やめる', time: 'タイム',
      moves: '手数', stage: 'ステージ', allClear: 'すべてクリアしました！', locked: '前のステージをクリアすると遊べます',
      fullscreen: '全画面', by: 'Marie Cats Works', failed: '失敗…', ending: 'エンディング' },
    en: { start: 'Start', cont: 'Continue', levels: 'Stages', how: 'How to play', settings: 'Settings', sound: 'Volume',
      lang: 'Language', theme: 'Display', light: 'Light', dark: 'Dark', close: 'Close', resume: 'Resume', restart: 'Restart',
      menu: 'Title', clear: 'Clear!', next: 'Next', again: 'Retry', paused: 'Paused', hint: 'Hint',
      reset: 'Delete save data', resetQ: 'Delete all progress?', yes: 'Delete', no: 'Cancel', time: 'Time',
      moves: 'Moves', stage: 'Stage', allClear: 'You cleared everything!', locked: 'Clear the previous stage to unlock',
      fullscreen: 'Fullscreen', by: 'Marie Cats Works', failed: 'Failed…', ending: 'Ending' }
  };

  /* ---------- boot ---------- */
  MCW.boot = function (cfg) {
    if (!cfg || !cfg.id || !cfg.genre) throw new Error('MCW.boot: id and genre are required');
    const genre = MCW.genres[cfg.genre];
    if (!genre) throw new Error('MCW.boot: genre module not loaded: ' + cfg.genre);
    const save = store(cfg.id);
    const langDefault = (navigator.language || 'ja').toLowerCase().startsWith('ja') ? 'ja' : 'en';
    const state = { lang: save.get('lang', langDefault), vol: save.get('vol', 0.7), theme: save.get('theme', cfg.theme || 'light') };
    const audio = makeAudio(() => state.vol);
    const levels = cfg.levels || [{}];
    const linear = cfg.linear !== false; // stages unlock in order
    let current = null; // running genre instance
    let curIndex = 0;
    let endInfo = null; // set when a stage ends (clear or fail) — read by the QA hook

    const app = {
      cfg, save, audio,
      get lang() { return state.lang; },
      t: (k) => (cfg.strings && cfg.strings[state.lang] && cfg.strings[state.lang][k]) || STR[state.lang][k] || STR.en[k] || k,
      L: (v) => (v == null ? '' : typeof v === 'string' ? v : v[state.lang] || v.en || v.ja || ''),
      sfx: (n) => audio.play(n),
      toast, modal, closeModal, shake
    };
    MCW.app = app;

    document.documentElement.lang = state.lang;
    document.documentElement.dataset.theme = state.theme;
    if (cfg.accent) document.documentElement.style.setProperty('--accent', cfg.accent);
    document.title = app.L(cfg.title);

    const root = $('<div class="mcw-app"><header class="mcw-top"></header><main class="mcw-stage" id="mcw-stage"></main></div>');
    document.body.innerHTML = '';
    document.body.appendChild(root);
    const top = root.querySelector('.mcw-top'), stage = root.querySelector('.mcw-stage');

    function topbar(opts) {
      opts = opts || {};
      top.innerHTML = '';
      if (opts.back) top.appendChild(ib('home', app.t('menu'), () => { app.sfx('click'); confirmLeave(); }));
      top.appendChild($('<div class="title">' + MCW.esc(app.L(cfg.title)) + '</div>'));
      if (opts.sub) top.appendChild($('<div class="sub">' + MCW.esc(opts.sub) + '</div>'));
      top.appendChild($('<div class="spacer"></div>'));
      const hud = $('<div class="mcw-hud" id="mcw-hud"></div>'); top.appendChild(hud);
      if (opts.hint) top.appendChild(ib('hint', app.t('hint') + ' (H)', () => { app.sfx('click'); opts.hint(); }));
      if (opts.restart) top.appendChild(ib('restart', app.t('restart') + ' (R)', () => { app.sfx('click'); opts.restart(); }));
      top.appendChild(ib(state.vol > 0 ? 'soundOn' : 'soundOff', app.t('sound'), (e) => {
        state.vol = state.vol > 0 ? 0 : 0.7; save.set('vol', state.vol); audio.setVolume();
        if (state.vol === 0) audio.ambient(false);
        e.currentTarget.innerHTML = MCW.icon(state.vol > 0 ? 'soundOn' : 'soundOff');
      }));
      top.appendChild(ib('full', app.t('fullscreen'), toggleFull));
      top.appendChild(ib('gear', app.t('settings') + ' (Esc)', () => { app.sfx('click'); settings(); }));
      return hud;
    }
    function ib(icon, label, fn) {
      const b = $('<button class="mcw-ib" title="' + MCW.esc(label) + '" aria-label="' + MCW.esc(label) + '">' + MCW.icon(icon) + '</button>');
      b.addEventListener('click', fn); return b;
    }
    function toggleFull() {
      try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* ignore */ }
    }
    let toastEl = null;
    function toast(msg) {
      if (toastEl) toastEl.remove();
      toastEl = $('<div class="mcw-toast" role="status"></div>'); toastEl.textContent = msg;
      document.body.appendChild(toastEl); const me = toastEl; setTimeout(() => me.remove(), 2500);
    }
    let overlay = null;
    function modal(inner, opts) {
      closeModal();
      overlay = $('<div class="mcw-overlay"><div class="mcw-modal" role="dialog" aria-modal="true"></div></div>');
      const m = overlay.firstElementChild;
      if (typeof inner === 'string') m.innerHTML = inner; else m.appendChild(inner);
      if (!(opts && opts.locked)) overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
      document.body.appendChild(overlay);
      if (current && current.pause) current.pause(true);
      const f = m.querySelector('.primary') || m.querySelector('button'); if (f) f.focus();
      return m;
    }
    function closeModal() {
      if (overlay) { overlay.remove(); overlay = null; if (current && current.pause) current.pause(false); }
    }
    function shake(el) { el = el || stage; el.classList.remove('mcw-shake'); void el.offsetWidth; el.classList.add('mcw-shake'); }
    function btn(label, icon, fn, primary) {
      const b = $('<button class="mcw-btn' + (primary ? ' primary' : '') + '">' + (icon ? MCW.icon(icon) : '') + '<span></span></button>');
      b.querySelector('span').textContent = label; b.addEventListener('click', () => { app.sfx('click'); fn(); }); return b;
    }

    function settings() {
      const m = $('<div></div>');
      m.appendChild($('<h2>' + MCW.esc(current ? app.t('paused') : app.t('settings')) + '</h2>'));
      const vol = $('<label class="mcw-set"><span>' + app.t('sound') + '</span><input type="range" min="0" max="1" step="0.05"></label>');
      const r = vol.querySelector('input'); r.value = state.vol;
      r.addEventListener('input', () => { state.vol = +r.value; save.set('vol', state.vol); audio.setVolume(); });
      r.addEventListener('change', () => app.sfx('click'));
      m.appendChild(vol);
      m.appendChild(seg(app.t('lang'), [['ja', '日本語'], ['en', 'English']], state.lang, (v) => { state.lang = v; save.set('lang', v); document.documentElement.lang = v; document.title = app.L(cfg.title); closeModal(); refresh(); }));
      m.appendChild(seg(app.t('theme'), [['light', app.t('light')], ['dark', app.t('dark')]], state.theme, (v) => { state.theme = v; save.set('theme', v); document.documentElement.dataset.theme = v; }));
      const row = $('<div class="row"></div>');
      if (current) {
        row.appendChild(btn(app.t('resume'), 'play', closeModal, true));
        row.appendChild(btn(app.t('menu'), 'home', () => { closeModal(); leave(); }));
      } else {
        row.appendChild(btn(app.t('close'), null, closeModal, true));
        const rs = btn(app.t('reset'), null, () => {
          const c = $('<div></div>');
          c.appendChild($('<p>' + app.t('resetQ') + '</p>'));
          const cr = $('<div class="row"></div>');
          cr.appendChild(btn(app.t('no'), null, closeModal));
          cr.appendChild(btn(app.t('yes'), null, () => { const keep = { lang: state.lang, vol: state.vol, theme: state.theme }; save.reset(); Object.keys(keep).forEach((k) => save.set(k, keep[k])); closeModal(); title(); }, true));
          c.appendChild(cr); modal(c);
        });
        row.appendChild(rs);
      }
      m.appendChild(row);
      modal(m);
    }
    function seg(label, opts, val, fn) {
      const w = $('<div class="mcw-set"><span>' + MCW.esc(label) + '</span><div class="mcw-seg"></div></div>');
      const s = w.querySelector('.mcw-seg');
      opts.forEach(([v, l]) => { const b = $('<button></button>'); b.textContent = l; if (v === val) b.className = 'on';
        b.addEventListener('click', () => { app.sfx('click'); s.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); fn(v); }); s.appendChild(b); });
      return w;
    }

    /* progress */
    const prog = () => save.get('progress', {});
    function stars(i) { return (prog()[i] || {}).stars || 0; }
    function unlocked(i) { return !linear || i === 0 || !!prog()[i - 1]; }
    function record(i, res) {
      const p = prog(), old = p[i] || {};
      p[i] = { stars: Math.max(old.stars || 0, res.stars || 1), best: old.best ? Math.min(old.best, res.time || old.best) : res.time };
      save.set('progress', p); save.set('last', i);
    }
    function nextOpen() { for (let i = 0; i < levels.length; i++) if (!prog()[i]) return i; return null; }

    /* screens */
    let screen = 'title';
    function refresh() { if (screen === 'title') title(); else if (screen === 'levels') levelSelect(); else if (current) { const h = topbarFor(curIndex); if (current.mount) current.mount(h); if (current.relang) current.relang(); } }

    function title() {
      screen = 'title'; stopCurrent(); audio.ambient(false);
      topbar();
      const s = $('<section class="mcw-title"></section>');
      s.appendChild($('<div class="logo">' + MCW.icon(cfg.icon || MCW.genreIcon[cfg.genre] || 'cat') + '</div>'));
      s.appendChild($('<div class="mcw-studio">' + app.t('by') + '</div>'));
      s.appendChild($('<h1></h1>')); s.lastChild.textContent = app.L(cfg.title);
      if (cfg.tagline) { s.appendChild($('<p></p>')); s.lastChild.textContent = app.L(cfg.tagline); }
      const row = $('<div class="row"></div>');
      const open = nextOpen();
      const anyDone = Object.keys(prog()).length > 0;
      row.appendChild(btn(anyDone && open !== null ? app.t('cont') : app.t('start'), 'play', () => play(open === null ? 0 : open), true));
      if (levels.length > 1) row.appendChild(btn(app.t('levels'), 'list', levelSelect));
      if (cfg.howto) row.appendChild(btn(app.t('how'), 'hint', () => {
        const m = $('<div></div>'); m.appendChild($('<h2>' + app.t('how') + '</h2>'));
        const p = $('<p style="text-align:left;white-space:pre-line"></p>'); p.textContent = app.L(cfg.howto); m.appendChild(p);
        const r = $('<div class="row"></div>'); r.appendChild(btn(app.t('close'), null, closeModal, true)); m.appendChild(r); modal(m);
      }));
      s.appendChild(row);
      if (genre.titleExtra) { const ex = genre.titleExtra(app, save); if (ex) s.appendChild(ex); }
      if (open === null && anyDone) { s.appendChild($('<p></p>')); s.lastChild.textContent = app.t('allClear'); }
      stage.innerHTML = ''; stage.appendChild(s);
    }

    function levelSelect() {
      screen = 'levels'; stopCurrent(); topbar({ back: true });
      const s = $('<section class="mcw-title"><h1 style="font-size:22px"></h1><div class="mcw-levels"></div></section>');
      s.querySelector('h1').textContent = app.t('levels');
      const g = s.querySelector('.mcw-levels');
      levels.forEach((lv, i) => {
        const ok = unlocked(i), st = stars(i);
        const b = $('<button class="mcw-lv' + (ok ? '' : ' locked') + '"></button>');
        b.title = ok ? (app.L(lv.name) || app.t('stage') + ' ' + (i + 1)) : app.t('locked');
        b.innerHTML = ok ? '<span>' + (i + 1) + '</span><span class="stars">' + [1, 2, 3].map((n) => (n <= st ? MCW.icon('star') : '<span style="opacity:.25">' + MCW.icon('star') + '</span>')).join('') + '</span>' : MCW.icon('lock');
        b.addEventListener('click', () => { if (ok) { app.sfx('click'); play(i); } else { app.sfx('bad'); toast(app.t('locked')); } });
        g.appendChild(b);
      });
      stage.innerHTML = ''; stage.appendChild(s);
    }

    function topbarFor(i) {
      const lv = levels[i] || {};
      const sub = levels.length > 1 ? (app.L(lv.name) || app.t('stage') + ' ' + (i + 1)) : '';
      return topbar({ back: true, sub, hint: current && current.hint ? () => current.hint() : null, restart: current && current.restart !== false ? () => play(i) : null });
    }

    function play(i) {
      stopCurrent(); screen = 'play'; curIndex = i; endInfo = null;
      stage.innerHTML = '';
      const ctx = {
        app, stage, level: levels[i], index: i, cfg,
        hud: null,
        complete: (res) => finish(i, res || {}),
        fail: (msg) => failed(i, msg)
      };
      current = genre.start(ctx) || {};
      ctx.hud = topbarFor(i);
      if (current.mount) current.mount(ctx.hud);
      MCW.debug.current = current;
    }
    function stopCurrent() { if (current && current.destroy) { try { current.destroy(); } catch (e) { console.error(e); } } current = null; MCW.debug.current = null; }
    function leave() { stopCurrent(); audio.ambient(false); levels.length > 1 ? levelSelect() : title(); }
    function confirmLeave() { leave(); }

    function finish(i, res) {
      endInfo = { ok: true, ending: res.title || 'clear', endingId: res.endingId || 'clear', res };
      record(i, res);
      app.sfx('win');
      const m = $('<div></div>');
      m.appendChild($('<h2></h2>')); m.lastChild.textContent = res.title || app.t('clear');
      if (res.stars) m.appendChild($('<div class="bigstars">' + [1, 2, 3].map((n) => '<span class="' + (n <= res.stars ? '' : 'off') + '">' + MCW.icon('star') + '</span>').join('') + '</div>'));
      const lines = [];
      if (res.time != null) lines.push(app.t('time') + ' ' + MCW.fmtTime(res.time));
      if (res.moves != null) lines.push(app.t('moves') + ' ' + res.moves);
      if (res.text) lines.push(res.text);
      if (lines.length) { m.appendChild($('<p></p>')); m.lastChild.textContent = lines.join(' ・ '); }
      const row = $('<div class="row"></div>');
      row.appendChild(btn(app.t('again'), 'restart', () => { closeModal(); play(i); }));
      if (i + 1 < levels.length) row.appendChild(btn(app.t('next'), 'next', () => { closeModal(); play(i + 1); }, true));
      else row.appendChild(btn(app.t('menu'), 'home', () => { closeModal(); stopCurrent(); title(); }, true));
      MCW.debug.lastResult = { index: i, res };
      modal(m, { locked: true });
      if (current && current.pause) current.pause(true);
    }
    function failed(i, msg) {
      endInfo = { ok: false, ending: 'fail', endingId: 'fail', res: { text: msg } };
      app.sfx('bad');
      const m = $('<div></div>');
      m.appendChild($('<h2>' + app.t('failed') + '</h2>'));
      if (msg) { m.appendChild($('<p></p>')); m.lastChild.textContent = msg; }
      const row = $('<div class="row"></div>');
      row.appendChild(btn(app.t('menu'), 'home', () => { closeModal(); leave(); }));
      row.appendChild(btn(app.t('again'), 'restart', () => { closeModal(); play(i); }, true));
      m.appendChild(row); modal(m, { locked: true });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { if (overlay) { closeModal(); } else settings(); return; }
      if (overlay || screen !== 'play' || !current) return;
      if ((e.key === 'h' || e.key === 'H') && current.hint) current.hint();
      else if ((e.key === 'r' || e.key === 'R') && current.restart !== false) play(curIndex);
      else if (current.key) current.key(e);
    });
    window.addEventListener('error', (e) => { MCW.debug.errors.push(String(e.message)); });


    /* QA hook for automated play-testing (see docs/QA_HOOK.md) */
    window.QA = {
      meta: {
        title: app.L(cfg.title), genre: cfg.genre, levels: levels.length,
        endings: genre.endings ? genre.endings(cfg) : ['clear'], // ids comparable with state().endingId
        maxSteps: cfg.qaMaxSteps || 5000
      },
      reset() { // wipe progress (keeps language/volume/theme) and return to the title without reloading
        closeModal(); const keep = { lang: state.lang, vol: state.vol, theme: state.theme }; save.reset();
        Object.keys(keep).forEach((k) => save.set(k, keep[k])); MCW.debug.errors.length = 0; endInfo = null; title(); return true;
      },
      state() {
        const q = current && current.qa;
        return { game: cfg.id, genre: cfg.genre, scene: endInfo ? 'result' : screen, level: curIndex, levels: levels.length,
          ended: !!endInfo, cleared: !!(endInfo && endInfo.ok), ending: endInfo ? endInfo.ending : null, endingId: endInfo ? endInfo.endingId : null,
          progress: endInfo && endInfo.ok ? 1 : q && q.progress ? Math.max(0, Math.min(1, q.progress())) : 0, errors: MCW.debug.errors.slice() };
      },
      actions() {
        if (screen !== 'play' || !current) return levels.map((_, i) => ({ type: 'play', level: i })).filter((a) => unlocked(a.level));
        if (endInfo) return [{ type: 'retry' }, { type: 'menu' }].concat(endInfo.ok && curIndex + 1 < levels.length ? [{ type: 'next' }] : []);
        return current.qa && current.qa.actions ? current.qa.actions() : [];
      },
      act(a) {
        if (!a) return false;
        if (a.type === 'play') { closeModal(); play(a.level || 0); return true; }
        if (a.type === 'retry') { closeModal(); play(curIndex); return true; }
        if (a.type === 'next') { closeModal(); play(curIndex + 1); return true; }
        if (a.type === 'menu') { closeModal(); leave(); return true; }
        if (!current || !current.qa || endInfo) return false;
        if (overlay && a.type !== 'code') closeModal();
        return current.qa.act(a) !== false;
      },
      solve() { // the next action on a shortest known path to clear the current stage
        if (screen !== 'play' || !current) return { type: 'play', level: nextOpen() === null ? 0 : nextOpen() };
        if (endInfo) return endInfo.ok && curIndex + 1 < levels.length ? { type: 'next' } : null;
        return current.qa && current.qa.next ? current.qa.next() : null;
      }
    };
    MCW.debug.play = play; MCW.debug.title = title; MCW.debug.levels = levels;
    title();
    return app;
  };
  MCW.debug = { errors: [], current: null, lastResult: null };
})();
