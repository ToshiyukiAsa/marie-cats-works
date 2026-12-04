/* Genre: story — branching short story / visual novel, with horror effects.
 * level: { start:'nodeId', nodes:{ id:{ bg?, speaker?, text, effect?:'shake'|'flicker'|'scare'|'dark', sfx?,
 *            next?:'id', choices?:[{ text, goto, set?, if? }], ending?:{ id, title } } } }
 * bg: preset name (night, station, train, corridor, red, dawn, room) or any CSS background.
 * Endings are collected in save data and shown on the title screen.
 */
(function () {
  'use strict';
  const BG = {
    night: 'radial-gradient(ellipse at 50% 110%,#1d2540 0%,#090b14 70%)',
    station: 'linear-gradient(180deg,#0d1018 0%,#1a2130 55%,#2a2f3a 56%,#151820 100%)',
    train: 'linear-gradient(180deg,#1b1f29 0%,#2b3242 40%,#5b6577 41%,#202532 60%,#12151c 100%)',
    corridor: 'radial-gradient(ellipse at 50% 50%,#2a2626 0%,#0b0a0a 75%)',
    red: 'radial-gradient(ellipse at 50% 60%,#5a0b0b 0%,#120202 75%)',
    dawn: 'linear-gradient(180deg,#f7c59f 0%,#e98a7c 45%,#5d5a8a 100%)',
    room: 'linear-gradient(180deg,#e9e2d6 0%,#d8cbb7 62%,#9b8467 63%,#7c6650 100%)'
  };
  const css = `
  .st-scene{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;transition:background 1s}
  .st-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.7) 100%)}
  .st-box{position:relative;margin:0 0 18px;width:min(900px,calc(100% - 28px));background:rgba(12,14,22,.86);color:#eef0f6;
    border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:14px 18px 16px;min-height:120px;cursor:pointer;backdrop-filter:blur(4px)}
  .st-sp{font-size:13px;font-weight:700;color:#ffcf7a;margin-bottom:4px;min-height:16px}
  .st-tx{font-size:clamp(15px,2.2vh,18px);line-height:1.85;white-space:pre-line}
  .st-more{position:absolute;right:14px;bottom:8px;width:16px;height:16px;opacity:.7;animation:stB 1s infinite}
  .st-ch{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px}
  .st-ch button{min-width:min(420px,86vw);padding:11px 18px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(18,20,30,.88);
    color:#fff;font-size:15px;cursor:pointer;transition:background .15s,transform .1s}
  .st-ch button:hover{background:rgba(60,64,90,.95);transform:translateY(-1px)}
  .st-flicker{animation:stF .9s steps(2) 2}
  .st-scare{position:absolute;inset:0;background:#7a0000;mix-blend-mode:multiply;animation:stS .7s ease-out forwards;pointer-events:none}
  .st-dark .st-scene{filter:brightness(.45)}
  .st-skip{position:absolute;right:12px;top:10px;z-index:2}
  @keyframes stB{50%{transform:translateY(3px)}}
  @keyframes stF{0%{filter:brightness(1)}50%{filter:brightness(.2)}}
  @keyframes stS{0%{opacity:1}100%{opacity:0}}
  .mcw-endings{font-size:13px;color:var(--muted);display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center}
  .mcw-endings span{padding:2px 9px;border-radius:999px;background:var(--surface-2)}`;
  let styled = false;
  function style() { if (!styled) { document.head.appendChild(MCW.el('<style>' + css + '</style>')); styled = true; } }

  MCW.genres.story = {
    endings(cfg) { return Object.values(((cfg.levels || [])[0] || {}).nodes || {}).filter((n) => n.ending).map((n) => n.ending.id); },
    titleExtra(app, save) {
      style();
      const lv = (app.cfg.levels || [])[0]; if (!lv) return null;
      const all = Object.values(lv.nodes).filter((n) => n.ending).map((n) => n.ending);
      const got = save.get('endings', []);
      const box = MCW.el('<div class="mcw-endings"></div>');
      box.appendChild(MCW.el('<b></b>')); box.lastChild.textContent = app.t('ending') + ' ' + got.length + '/' + all.length;
      all.forEach((e) => { const s = MCW.el('<span></span>'); s.textContent = got.includes(e.id) ? app.L(e.title) : '？？？'; box.appendChild(s); });
      return box;
    },
    start(ctx) {
      style();
      const { app, stage, level } = ctx;
      const flags = new Set(), visited = new Set();
      let node = null, typing = null, full = '', shown = 0, done = false, paused = false;
      const scene = MCW.el('<div class="st-scene"><div class="st-vig"></div><div class="st-box" role="button" tabindex="0"><div class="st-sp"></div><div class="st-tx" aria-live="polite"></div></div></div>');
      const box = scene.querySelector('.st-box'), sp = scene.querySelector('.st-sp'), tx = scene.querySelector('.st-tx');
      stage.appendChild(scene);
      if (app.cfg.ambient) app.audio.ambient(true, app.cfg.ambient);

      function test(c) { if (!c) return true; if (c.flag) return flags.has(c.flag); if (c.not) return !flags.has(c.not); return true; }
      function go(id) {
        visited.add(id); node = level.nodes[id]; if (!node) { console.error('story: missing node', id); return; }
        const bg = node.bg ? BG[node.bg] || node.bg : null; if (bg) scene.style.background = bg;
        stage.classList.toggle('st-dark', node.effect === 'dark');
        if (node.effect === 'shake') app.shake();
        if (node.effect === 'flicker') { scene.classList.remove('st-flicker'); void scene.offsetWidth; scene.classList.add('st-flicker'); }
        if (node.effect === 'scare') { app.sfx('scare'); const s = MCW.el('<div class="st-scare"></div>'); scene.appendChild(s); setTimeout(() => s.remove(), 800); app.shake(); }
        if (node.sfx) app.sfx(node.sfx);
        scene.querySelectorAll('.st-ch').forEach((x) => x.remove());
        box.style.display = '';
        sp.textContent = app.L(node.speaker);
        full = app.L(node.text); shown = 0; tx.textContent = '';
        clearInterval(typing);
        typing = setInterval(() => { if (paused) return; shown++; tx.textContent = full.slice(0, shown); if (shown % 3 === 0) app.sfx('type'); if (shown >= full.length) finishTyping(); }, 28);
      }
      function finishTyping() {
        clearInterval(typing); typing = null; tx.textContent = full;
        if (!box.querySelector('.st-more')) box.insertAdjacentHTML('beforeend', '<span class="st-more">' + MCW.icon('next') + '</span>');
        if (node.choices) showChoices();
      }
      function showChoices() {
        const ch = MCW.el('<div class="st-ch"></div>');
        node.choices.filter((c) => test(c.if)).forEach((c) => {
          const b = document.createElement('button'); b.textContent = app.L(c.text);
          b.addEventListener('click', (e) => { e.stopPropagation(); choose(c); }); ch.appendChild(b);
        });
        box.style.display = 'none'; scene.appendChild(ch);
      }
      function choose(c) { app.sfx('click'); if (c.set) [].concat(c.set).forEach((f) => flags.add(f)); go(c.goto); }
      function advance() {
        if (done || !node) return;
        box.querySelectorAll('.st-more').forEach((x) => x.remove());
        if (typing) { finishTyping(); return; }
        if (node.choices) return;
        if (node.ending) { end(node.ending); return; }
        if (node.next) go(node.next);
      }
      function end(e) {
        done = true;
        const got = app.save.get('endings', []); if (!got.includes(e.id)) { got.push(e.id); app.save.set('endings', got); }
        const total = Object.values(level.nodes).filter((n) => n.ending).length;
        app.audio.ambient(false);
        ctx.complete({ endingId: e.id, title: app.L(e.title), stars: e.good ? 3 : e.stars || 2, text: app.t('ending') + ' ' + got.length + '/' + total });
      }
      box.addEventListener('click', advance);
      go(level.start);
      return {
        key(e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advance(); } },
        pause(p) { paused = p; },
        relang() { if (node) { sp.textContent = app.L(node.speaker); full = app.L(node.text); shown = Math.min(shown, full.length); tx.textContent = typing ? full.slice(0, shown) : full; const ch = scene.querySelector('.st-ch'); if (ch) { ch.remove(); showChoices(); } } },
        hint: null,
        restart: true,
        destroy() { clearInterval(typing); app.audio.ambient(false); stage.classList.remove('st-dark'); },
        qa: {
          progress: () => (done ? 1 : visited.size / Object.keys(level.nodes).length),
          actions: () => (done ? [] : node.choices ? node.choices.filter((c) => test(c.if)).map((c, k) => ({ type: 'choose', index: k })) : [{ type: 'advance' }]),
          act: (a) => {
            if (a.type === 'choose' && node.choices) { if (typing) finishTyping(); const cs = node.choices.filter((c) => test(c.if)); if (!cs[a.index]) return false; choose(cs[a.index]); return; }
            if (a.type === 'advance') { advance(); return; }
            return false;
          },
          next: () => (done ? null : node.choices ? { type: 'choose', index: 0 } : { type: 'advance' })
        },
        solve(pick) { // follow choice index `pick` (default 0) until an ending
          let guard = 500;
          while (!done && guard-- > 0) {
            if (typing) finishTyping();
            if (node.choices) { const cs = node.choices.filter((c) => test(c.if)); choose(cs[Math.min(pick || 0, cs.length - 1)]); } else advance();
          }
          return done;
        }
      };
    }
  };
})();
