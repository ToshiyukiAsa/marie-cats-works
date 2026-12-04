/* Marie and the Clockmaker's House — game logic. */
(function () {
  'use strict';
  const SAVE_KEY = 'mcw-escape01-save-v2';
  const PREF_KEY = 'mcw-escape01-prefs-v1';
  const DRAWER_CODE = '3816';
  const DOOR_CODE = '1025';
  const SYMBOLS = ['paw', 'moon', 'fish', 'star'];
  const SYMBOL_ANSWER = [1, 2, 0, 3]; // moon, fish, paw, star
  const DIAL_COLORS = ['#c0473c', '#3d6fb6', '#e0b33c'];
  const DIAL_ANSWER = [2, 5, 1]; // candles in the photo: red 2, blue 5, yellow 1

  const store = {
    get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } }
  };

  const detectLang = () => { const l = (navigator.language || 'ja').toLowerCase(); return l.startsWith('ja') ? 'ja' : l.startsWith('zh') ? 'zh' : l.startsWith('ko') ? 'ko' : 'en'; };
  const prefs = Object.assign({ lang: detectLang(), sound: true }, store.get(PREF_KEY) || {});
  if (!window.STRINGS[prefs.lang]) prefs.lang = 'ja';
  let S = null;            // game state
  let sessionStart = 0;
  let marieLine = 0;
  const $ = (sel) => document.querySelector(sel);
  const T = () => window.STRINGS[prefs.lang];
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Sound (Web Audio, generated) ---------- */
  let ac = null;
  function tone(freqs, dur, type, vol) {
    if (!prefs.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = ac.currentTime;
      freqs.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * dur);
        g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + i * dur + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + (i + 1) * dur);
        o.connect(g).connect(ac.destination); o.start(t0 + i * dur); o.stop(t0 + (i + 1) * dur + 0.02);
      });
    } catch (e) { /* audio unavailable */ }
  }
  const sfx = {
    click: () => tone([660], 0.05, 'triangle', 0.06),
    get: () => tone([660, 880, 1175], 0.08, 'triangle', 0.1),
    ok: () => tone([523, 659, 784, 1046], 0.09, 'sine', 0.12),
    ng: () => tone([180, 140], 0.12, 'square', 0.05),
    meow: () => tone([740, 880, 620], 0.1, 'sine', 0.08),
    lock: () => tone([320, 180], 0.06, 'square', 0.05)
  };

  /* Room ambience: a quiet pad per room, plus ticking clocks in the kitchen and hall.
     The study stays without ticking because its clock has stopped (part of the last puzzle). */
  let amb = null;
  function stopAmbience() {
    if (!amb) return;
    clearInterval(amb.timer);
    try { amb.gain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.2); } catch (e) { /* ignore */ }
    const old = amb; amb = null;
    setTimeout(() => { old.nodes.forEach(n => { try { n.stop(); } catch (e) { /* ignore */ } }); try { old.gain.disconnect(); } catch (e) { /* ignore */ } }, 600);
  }
  function startAmbience(room) {
    if (!prefs.sound || document.hidden) { stopAmbience(); return; }
    if (amb && amb.room === room) return;
    stopAmbience();
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const gain = ac.createGain(); gain.gain.value = 0.0001; gain.connect(ac.destination);
      gain.gain.setTargetAtTime(1, ac.currentTime, 0.6);
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(gain);
      const pad = { study: [110, 164.8], kitchen: [98, 146.8], hall: [82.4, 123.5] }[room];
      const nodes = pad.map(f => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; og.gain.value = 0.016; o.connect(og).connect(lp); o.start(); return o; });
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 180; lfo.connect(lg).connect(lp.frequency); lfo.start(); nodes.push(lfo);
      let n = 0;
      const timer = room === 'study' ? 0 : setInterval(() => {
        if (room === 'kitchen') tone([n++ % 2 ? 1900 : 2300], 0.022, 'square', 0.012);
        else tone([n++ % 2 ? 900 : 1100], 0.04, 'triangle', 0.03);
      }, 1000);
      amb = { room, gain, nodes, timer };
    } catch (e) { amb = null; }
  }

  /* ---------- State ---------- */
  function fresh() { return { v: 2, dial: [0, 0, 0], room: 'study', inv: [], f: {}, sel: null, hints: 0, hintSeen: {}, elapsed: 0, sym: [0, 0, 0, 0] }; }
  function save() { if (S && !S.f.done) store.set(SAVE_KEY, Object.assign({}, S, { elapsed: elapsedNow() })); }
  function elapsedNow() { return S.elapsed + (sessionStart ? Date.now() - sessionStart : 0); }
  function has(id) { return S.inv.includes(id); }
  function add(...ids) { ids.forEach(id => { if (!has(id)) S.inv.push(id); }); }
  function remove(id) { S.inv = S.inv.filter(x => x !== id); if (S.sel === id) S.sel = null; }
  function validSave(d) { return d && d.v === 2 && Array.isArray(d.inv) && d.f && ['study', 'kitchen', 'hall'].includes(d.room); }

  /* ---------- Screens ---------- */
  function show(id) { document.querySelectorAll('.screen').forEach(el => el.classList.toggle('on', el.id === id)); }

  function renderTitle() {
    const t = T();
    $('#tTitle').textContent = t.title; $('#tSub').textContent = t.subtitle; $('#tNote').textContent = t.pcNote;
    $('#btnNew').textContent = t.newGame; $('#btnCont').textContent = t.cont; $('#langs').innerHTML = window.LANGS.map(([code, name]) => `<button class="lang${code === prefs.lang ? ' on' : ''}" data-lang="${code}" lang="${code === 'zh' ? 'zh-Hans' : code}" aria-pressed="${code === prefs.lang}">${name}</button>`).join('');
    $('#btnCont').hidden = !validSave(store.get(SAVE_KEY));
    $('#titleArt').innerHTML = backdrop('T', ART.cat(640, 640, 1.5));
    document.documentElement.lang = prefs.lang === 'zh' ? 'zh-Hans' : prefs.lang;
    document.title = t.title;
    stopAmbience(); stopTune();
    show('title');
  }

  // A non-interactive copy of the study, used behind the title and intro screens.
  function backdrop(suffix, extra) {
    const art = ART.study({}).replace(/ class="hs" data-hs="[^"]*"/g, '').replace(/id="(wp|lamp)"/g, `id="$1${suffix}"`).replace(/url\(#(wp|lamp)\)/g, `url(#$1${suffix})`);
    return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">${art}${extra || ''}</svg>`;
  }

  /* Short music-box tune for the intro (original melody, generated with Web Audio). */
  const TUNE = [[659, 1], [784, 1], [1047, 1], [988, 2], [784, 1], [880, 1], [1175, 1], [1047, 2], [880, 1], [784, 1], [1047, 1], [1319, 1], [1175, 1], [1047, 1], [988, 1], [784, 1], [880, 1], [1047, 3]];
  let tuneTimer = null, tuneGain = null;
  function playTune() {
    stopTune();
    if (!prefs.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      tuneGain = ac.createGain(); tuneGain.gain.value = 0.5; tuneGain.connect(ac.destination);
      const beat = 0.34; let t = ac.currentTime + 0.15;
      TUNE.forEach(([f, d]) => {
        [[f, 0.09], [f * 2, 0.025]].forEach(([fr, v]) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine'; o.frequency.value = fr;
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
          o.connect(g).connect(tuneGain); o.start(t); o.stop(t + 1.5);
        });
        t += d * beat;
      });
      const len = TUNE.reduce((a, [, d]) => a + d, 0) * beat;
      tuneTimer = setTimeout(() => { if ($('#intro').classList.contains('on')) playTune(); }, (len + 1.2) * 1000);
    } catch (e) { /* audio unavailable */ }
  }
  function stopTune() {
    clearTimeout(tuneTimer); tuneTimer = null;
    if (tuneGain) { try { tuneGain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.15); } catch (e) { /* ignore */ } const g = tuneGain; tuneGain = null; setTimeout(() => { try { g.disconnect(); } catch (e) { /* ignore */ } }, 800); }
  }

  function startNew() {
    S = fresh(); store.del(SAVE_KEY);
    const t = T();
    $('#introText').innerHTML = t.intro.map(p => `<p>${esc(p)}</p>`).join('');
    $('#btnStart').textContent = t.start;
    $('#introArt').innerHTML = backdrop('I', ART.cat(1000, 640, 1.1));
    show('intro');
    playTune();
    setTimeout(sfx.lock, 1800);
  }
  function beginPlay() {
    stopTune();
    sessionStart = Date.now(); show('game'); renderGame(); save();
    if (!S.tip) { S.tip = 1; say(m('howto')); save(); }
  }
  function continueGame() {
    const d = store.get(SAVE_KEY);
    if (!validSave(d)) { startNew(); return; }
    S = Object.assign(fresh(), d); S.sel = null;
    beginPlay();
  }

  /* ---------- Game render ---------- */
  const FOLLOW_POS = { study: [600, 560], kitchen: [720, 560], hall: [450, 566] };
  function renderGame() {
    const t = T();
    let svg = ART[S.room](S.f);
    if (S.f.marieDown) { const [x, y] = FOLLOW_POS[S.room]; svg += `<g class="hs" data-hs="marieF">${ART.cat(x, y, 0.8)}</g>`; }
    $('#scene').innerHTML = `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid meet">${svg}</svg>`;
    startAmbience(S.room);
    $('#scene').querySelectorAll('.hs').forEach(el => { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); });
    $('#roomName').textContent = t.rooms[S.room];
    $('#navL').hidden = S.room === 'study';
    $('#navR').hidden = S.room === 'hall' || (S.room === 'study' && !S.f.kitchenOpen);
    $('#hintBtnLabel').textContent = t.hintTitle;
    $('#btnSound').innerHTML = prefs.sound ? ART.UI.soundOn : ART.UI.soundOff;
    $('#btnSound').setAttribute('aria-label', t.sound);
    $('#btnHome').setAttribute('aria-label', t.home);
    renderInv();
  }
  function renderInv() {
    const t = T();
    const slots = [];
    for (let i = 0; i < 8; i++) {
      const id = S.inv[i];
      slots.push(id
        ? `<button class="slot${S.sel === id ? ' sel' : ''}" data-item="${id}" title="${esc(t.items[id][0])}" aria-label="${esc(t.items[id][0])}">${ART.icon(id)}</button>`
        : '<div class="slot empty"></div>');
    }
    $('#inv').innerHTML = slots.join('');
  }

  let msgTimer = null, sayCount = 0;
  function say(text, kind) {
    sayCount++;
    const box = $('#msg');
    box.textContent = text; box.className = 'msg on' + (kind ? ' ' + kind : '');
    clearTimeout(msgTimer); msgTimer = setTimeout(() => box.classList.remove('on'), Math.max(3500, text.length * 110));
  }
  const m = (k) => T().m[k];

  function go(room) { S.room = room; sfx.click(); renderGame(); save(); }

  /* ---------- Interactions ---------- */
  function act(hs) {
    const f = S.f, sel = S.sel, t = T();
    const use = (id) => sel === id;
    const before = sayCount;
    let handled = true;
    switch (hs) {
      // study
      case 'window': say(m('window')); break;
      case 'shelf': openView('books'); break;
      case 'desk': say(m('desk')); break;
      case 'note': openView('note'); break;
      case 'clock': openView('clock'); say(m('clockStopped')); break;
      case 'kclock': say(m('kitchenClock')); break;
      case 'hclock': say(m('hallClock')); break;
      case 'flashlight': f.gotFlash = true; add('flashlight'); sfx.get(); say(m('gotFlash'), 'get'); break;
      case 'drawer':
        if (!f.drawerOpen) openView('drawerPad');
        else if (!f.gotSmallKey) { f.gotSmallKey = true; add('smallKey'); sfx.get(); say(m('gotSmallKey'), 'get'); }
        else say(m('drawerEmpty'));
        break;
      case 'armchair':
        if (f.gotKitchenKey) say(m('armchairEmpty'));
        else if (use('flashOn')) { f.gotKitchenKey = true; add('kitchenKey'); S.sel = null; sfx.get(); say(m('gotKitchenKey'), 'get'); }
        else if (use('flashlight')) { sfx.ng(); say(m('armchairNoPower')); }
        else say(m('armchairDark'));
        break;
      case 'cabinet':
        if (f.cabinetOpen) {
          if (!f.gotToy) { f.gotToy = true; add('toy', 'battery'); sfx.get(); say(m('gotToyBattery'), 'get'); } else say(m('cabinetEmpty'));
        } else if (use('smallKey')) { f.cabinetOpen = true; remove('smallKey'); sfx.ok(); say(m('cabinetOpened'), 'get'); }
        else say(m('cabinetLocked'));
        break;
      case 'doorK':
        if (f.kitchenOpen) { go('kitchen'); return; }
        if (use('kitchenKey')) { f.kitchenOpen = true; remove('kitchenKey'); sfx.ok(); say(m('doorOpened'), 'get'); }
        else say(m('doorLocked'));
        break;
      // kitchen
      case 'marie':
        if (use('toy') || use('magnetStick')) { f.marieDown = true; add('medal'); S.sel = null; sfx.meow(); say(m('marieDown'), 'get'); }
        else say(m('marieHigh'));
        break;
      case 'marieF': sfx.meow(); say(t.m.marieF[marieLine++ % t.m.marieF.length]); break;
      case 'fridge': openView('fridgeNote'); break;
      case 'cupboard':
        if (!f.cupboardOpen) openView('symbolLock');
        else if (!f.gotMagnet) { f.gotMagnet = true; add('magnet'); sfx.get(); say(m('gotMagnet'), 'get'); }
        else say(m('cupboardEmpty'));
        break;
      case 'vent': say(m('ventScrews')); break;
      case 'stove': say(m('stove')); break;
      case 'table': say(m('table')); break;
      case 'toHall': go('hall'); return;
      // hall
      case 'coat': say(m('coat')); break;
      case 'shoes': if (f.shoesOpen) openView('vent'); else { openView('dialLock'); say(m('shoes')); } break;
      case 'photo': openView('photo'); break;
      case 'umbrella':
        if (f.gotHallKey) say(m('umbrellaEmpty'));
        else if (use('magnetStick')) { f.gotHallKey = true; add('hallKey'); S.sel = null; sfx.get(); say(m('gotHallKey'), 'get'); }
        else if (use('magnet')) say(m('umbrellaShort'));
        else say(m('umbrellaDeep'));
        break;
      case 'door':
        if (!f.doorKey) {
          if (use('hallKey')) { f.doorKey = true; remove('hallKey'); sfx.ok(); if (checkEnd()) return; say(m('doorKeyUsed'), 'get'); }
          else say(m('doorLockedHall'));
        } else openView('doorPad');
        break;
      case 'keypad': openView('doorPad'); break;
      default: handled = false;
    }
    if (handled && sel && S.sel === sel && wasNoUse(hs, sel) && (sayCount === before || /^(window|shelf|desk|note|clock|kclock|hclock|stove|table|coat|shoes|photo|fridge|marieF|keypad|drawer|cupboard|cabinet|doorK|armchair|umbrella|marie|door|vent)$/.test(hs)) && !$('#view').classList.contains('on')) { sfx.ng(); say(m('noUse')); }
    renderGame(); save();
  }

  // An item was selected but the click did not use it.
  function wasNoUse(hs, sel) {
    const uses = { flashOn: ['armchair'], flashlight: ['armchair'], smallKey: ['cabinet'], kitchenKey: ['doorK'], toy: ['marie'], magnetStick: ['marie', 'umbrella'], magnet: ['umbrella'], hallKey: ['door'] };
    return !(uses[sel] || []).includes(hs);
  }

  function combine(a, b) {
    const pair = [a, b].sort().join('+');
    if (pair === 'battery+flashlight') { remove('battery'); remove('flashlight'); add('flashOn'); S.sel = 'flashOn'; sfx.ok(); say(m('combinedFlash'), 'get'); }
    else if (pair === 'magnet+toy') { remove('magnet'); remove('toy'); add('magnetStick'); S.sel = 'magnetStick'; sfx.ok(); say(m('combinedStick'), 'get'); }
    else return false;
    renderInv(); save(); return true;
  }

  function clickItem(id) {
    const t = T();
    if (S.sel && S.sel !== id) {
      if (combine(S.sel, id)) return;
      sfx.ng(); say(m('cantCombine'));
      S.sel = id;
    } else if (S.sel === id) { S.sel = null; renderInv(); return; }
    else S.sel = id;
    sfx.click();
    say(`${t.items[id][0]} — ${t.items[id][1]}`);
    renderInv();
    if (id === 'medal') openView('medal');
  }

  /* ---------- Close-up views ---------- */
  function openView(name) {
    const t = T(), v = t.v;
    let title = '', body = '';
    switch (name) {
      case 'books': title = t.rooms.study; body = ART.booksView(); break;
      case 'note': body = ART.noteView(v.note); break;
      case 'clock': body = ART.clockView(); break;
      case 'medal': title = t.items.medal[0]; body = ART.medalView(); break;
      case 'vent': body = ART.paperView(v.vent, '#2a2a2a'); break;
      case 'fridgeNote': body = ART.paperView(v.fridgeNote, '#e9edf0'); break;
      case 'photo': body = ART.photoView(v.photo); break;
      case 'drawerPad': title = v.drawerPad; body = keypadHTML(); break;
      case 'doorPad': title = v.doorPad; body = keypadHTML(); break;
      case 'symbolLock': title = v.symbolLock; body = symbolHTML(); break;
      case 'dialLock': title = v.dialLock; body = dialHTML(); break;
    }
    $('#viewTitle').textContent = title;
    $('#viewBody').innerHTML = body;
    $('#viewClose').textContent = t.back;
    $('#view').dataset.name = name;
    $('#view').classList.add('on');
    if (name === 'drawerPad' || name === 'doorPad') bindKeypad(name);
    if (name === 'symbolLock') bindSymbols();
    if (name === 'dialLock') bindDials();
  }
  function closeView() { $('#view').classList.remove('on'); $('#view').dataset.name = ''; }

  function keypadHTML() {
    const t = T();
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    return `<div class="pad"><div class="pad-display" id="padDisp">----</div><div class="pad-keys">${keys.map(k => `<button class="key${k === 'OK' ? ' ok' : k === 'C' ? ' clr' : ''}" data-key="${k}">${k === 'OK' ? esc(t.ok) : k === 'C' ? esc(t.clear) : k}</button>`).join('')}</div></div>`;
  }
  function bindKeypad(name) {
    let code = '';
    const disp = $('#padDisp');
    const upd = () => { disp.textContent = (code + '----').slice(0, 4); disp.classList.remove('bad', 'good'); };
    $('#viewBody').querySelectorAll('.key').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.key;
      if (k === 'C') { code = ''; upd(); sfx.click(); return; }
      if (k === 'OK') { submitCode(name, code, disp); code = ''; return; }
      if (code.length < 4) { code += k; upd(); sfx.click(); }
    }));
  }
  function submitCode(name, code, disp) {
    // The door accepts 10:25 written either way (1025 or 2225), since the ending says it was 10:25 at night.
    const right = name === 'drawerPad' ? [DRAWER_CODE] : [DOOR_CODE, '2225'];
    if (!right.includes(code)) { disp.classList.add('bad'); sfx.ng(); say(m('codeWrong')); return; }
    disp.classList.add('good');
    if (name === 'drawerPad') {
      S.f.drawerOpen = true; sfx.ok(); closeView(); say(m('drawerOpened'), 'get'); renderGame(); save();
    } else {
      S.f.codeOk = true; sfx.ok(); renderGame(); save();
      if (!checkEnd()) { closeView(); say(m('codeOkNeedKey')); }
    }
  }

  function symbolHTML() {
    const t = T();
    return `<div class="symlock">${S.sym.map((v, i) => `<button class="symslot" data-i="${i}" aria-label="${i + 1}"><svg viewBox="0 0 100 100">${ART.sym(SYMBOLS[v], 50, 50, 70, '#e3b341')}</svg></button>`).join('')}</div>
      <button class="key ok sym-ok" id="symOk">${esc(t.ok)}</button>`;
  }
  function bindSymbols() {
    $('#viewBody').querySelectorAll('.symslot').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i; S.sym[i] = (S.sym[i] + 1) % SYMBOLS.length;
      b.innerHTML = `<svg viewBox="0 0 100 100">${ART.sym(SYMBOLS[S.sym[i]], 50, 50, 70, '#e3b341')}</svg>`;
      sfx.click(); save();
    }));
    $('#symOk').addEventListener('click', () => {
      if (S.sym.every((v, i) => v === SYMBOL_ANSWER[i])) { S.f.cupboardOpen = true; sfx.ok(); closeView(); say(m('cupboardOpened'), 'get'); renderGame(); save(); }
      else { sfx.ng(); say(m('cupboardWrong')); }
    });
  }

  function dialHTML() {
    const t = T();
    return `<div class="symlock dial-lock">${S.dial.map((v, i) => `<button class="symslot dial dial-${i}" data-d="${i}" style="background-color:${DIAL_COLORS[i]}" aria-label="${i + 1}">${v}</button>`).join('')}</div>
      <button class="key ok sym-ok" id="dialOk">${esc(t.ok)}</button>`;
  }
  function bindDials() {
    $('#viewBody').querySelectorAll('.dial').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.d; S.dial[i] = (S.dial[i] + 1) % 10; b.textContent = S.dial[i]; sfx.click(); save();
    }));
    $('#dialOk').addEventListener('click', () => {
      if (S.dial.every((v, i) => v === DIAL_ANSWER[i])) { S.f.shoesOpen = true; sfx.ok(); renderGame(); save(); openView('vent'); say(m('shoesOpened'), 'get'); }
      else { sfx.ng(); say(m('shoesWrong')); }
    });
  }

  /* ---------- Hints ---------- */
  function hintStep() {
    const f = S.f;
    const steps = [!f.drawerOpen, !f.cabinetOpen, !has('flashOn') && !f.gotKitchenKey, !f.gotKitchenKey, !f.kitchenOpen, !f.marieDown, !f.cupboardOpen, !f.shoesOpen, !f.gotHallKey, !f.doorKey, !f.codeOk];
    const i = steps.indexOf(true);
    return i < 0 ? steps.length - 1 : i;
  }
  function openHint() {
    const step = hintStep();
    if (!S.hintSeen[step]) { S.hintSeen[step] = 1; S.hints++; }
    renderHint(step); $('#hint').classList.add('on'); save();
  }
  function renderHint(step) {
    const t = T(), list = t.hints[step], lvl = S.hintSeen[step];
    $('#hintTitle').textContent = t.hintTitle;
    $('#hintBody').innerHTML = list.slice(0, lvl).map((h, i) => `<p class="${i === lvl - 1 ? 'new' : ''}"><span>${esc(t.hintLevel.replace('{a}', i + 1).replace('{b}', list.length))}</span>${esc(h)}</p>`).join('');
    $('#hintMore').textContent = t.hintMore; $('#hintMore').hidden = lvl >= list.length;
    $('#hintClose').textContent = t.close;
    $('#hintCount').textContent = t.hintCount.replace('{n}', S.hints);
    $('#hint').dataset.step = step;
  }
  function moreHint() {
    const step = +$('#hint').dataset.step;
    if (S.hintSeen[step] < T().hints[step].length) { S.hintSeen[step]++; S.hints++; sfx.click(); renderHint(step); save(); }
  }

  /* ---------- Ending ---------- */
  function checkEnd() {
    if (!(S.f.doorKey && S.f.codeOk)) return false;
    const ms = elapsedNow(); S.f.done = true; sessionStart = 0;
    store.del(SAVE_KEY);
    closeView();
    const t = T();
    const min = Math.floor(ms / 60000), sec = Math.floor(ms / 1000) % 60;
    const rank = S.hints === 0 ? 'S' : S.hints <= 3 ? 'A' : S.hints <= 8 ? 'B' : 'C';
    $('#endTitle').textContent = t.endTitle;
    $('#endArt').innerHTML = `<svg viewBox="0 0 800 300"><rect width="800" height="300" fill="#22304a"/><circle cx="660" cy="70" r="34" fill="#f3e7b5"/>
      <rect x="0" y="230" width="800" height="70" fill="#3a5a3a"/><path d="M300 230 L330 60 L470 60 L500 230Z" fill="#ffd98a" opacity=".35"/>
      <rect x="330" y="60" width="140" height="170" fill="#ffe9b0" opacity=".5"/>
      <g transform="translate(560 232)"><rect x="-20" y="-44" width="13" height="44" fill="#3b3f46"/><rect x="7" y="-44" width="13" height="44" fill="#3b3f46"/><rect x="-24" y="-124" width="48" height="86" rx="16" fill="#5b6b7b"/>
        <circle cx="0" cy="-142" r="20" fill="#d9b48f"/><path d="M-20 -146 q20 -26 40 0 q-20 -12 -40 0z" fill="#8a8a8a"/><circle cx="-7" cy="-142" r="2.2" fill="#2b2222"/><circle cx="7" cy="-142" r="2.2" fill="#2b2222"/>
        <path d="M-7 -133 q7 6 14 0" stroke="#2b2222" stroke-width="2" fill="none"/><rect x="28" y="-42" width="36" height="42" rx="5" fill="#b8863b"/><path d="M38 -42 v-8 h16 v8" stroke="#6e4426" stroke-width="3" fill="none"/></g>
      ${ART.cat(400, 260, 0.9, 'happy')}</svg>`;
    $('#endText').innerHTML = t.end.map(p => `<p>${esc(p)}</p>`).join('');
    $('#endStats').innerHTML = `<div><span>${esc(t.time)}</span><b>${min}:${String(sec).padStart(2, '0')}</b></div><div><span>${esc(t.hintsUsed)}</span><b>${S.hints}</b></div><div><span>${esc(t.rank)}</span><b class="rank">${rank}</b></div>`;
    $('#endThanks').textContent = t.thanks; $('#btnAgain').textContent = t.again;
    sfx.ok(); setTimeout(sfx.meow, 500); setTimeout(() => { if ($('#ending').classList.contains('on')) playTune(); }, 1200);
    stopAmbience();
    show('ending');
    return true;
  }

  /* ---------- Layout scaling ---------- */
  function fit() {
    const w = window.innerWidth, h = window.innerHeight;
    const s = Math.min(w / 1280, h / 720);
    const stage = $('#stage');
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  /* ---------- Wiring ---------- */
  function init() {
    $('#btnNew').addEventListener('click', () => { sfx.click(); startNew(); });
    $('#btnCont').addEventListener('click', () => { sfx.click(); continueGame(); });
    $('#langs').addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (!b) return; prefs.lang = b.dataset.lang; store.set(PREF_KEY, prefs); sfx.click(); renderTitle(); });
    $('#btnStart').addEventListener('click', () => { sfx.click(); beginPlay(); });
    $('#btnAgain').addEventListener('click', () => { S = null; renderTitle(); });
    $('#btnHome').addEventListener('click', () => { if (S) { save(); S.elapsed = elapsedNow(); sessionStart = 0; } closeView(); $('#hint').classList.remove('on'); renderTitle(); });
    $('#btnSound').addEventListener('click', () => { prefs.sound = !prefs.sound; store.set(PREF_KEY, prefs); renderGame(); sfx.click(); });
    $('#btnHint').addEventListener('click', openHint);
    $('#hintMore').addEventListener('click', moreHint);
    $('#hintClose').addEventListener('click', () => $('#hint').classList.remove('on'));
    $('#viewClose').addEventListener('click', closeView);
    $('#navL').addEventListener('click', () => go(S.room === 'hall' ? 'kitchen' : 'study'));
    $('#navR').addEventListener('click', () => go(S.room === 'study' ? 'kitchen' : 'hall'));
    const sceneHandler = (e) => {
      const el = e.target.closest('[data-hs]');
      if (!el) { if (S.sel) { S.sel = null; renderInv(); } return; }
      act(el.dataset.hs);
    };
    $('#scene').addEventListener('click', sceneHandler);
    $('#scene').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sceneHandler(e); } });
    $('#inv').addEventListener('click', (e) => { const b = e.target.closest('[data-item]'); if (b) clickItem(b.dataset.item); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeView(); $('#hint').classList.remove('on'); } });
    window.addEventListener('resize', fit);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopAmbience(); else if (S && $('#game').classList.contains('on')) startAmbience(S.room); });
    window.addEventListener('beforeunload', () => { if (S && sessionStart) save(); });
    fit(); renderTitle();
  }

  // Test hook (read-only snapshot) used by automated tests.
  window.__escape01 = { state: () => (S ? JSON.parse(JSON.stringify(S)) : null) };
  document.addEventListener('DOMContentLoaded', init);
})();
