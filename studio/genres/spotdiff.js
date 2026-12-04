/* Genre: spotdiff — spot-the-difference, procedurally drawn from a seed (no image assets needed).
 * level: { seed, shapes:14..30, diffs:3..8, mistakes:5, palette?:[colors], bg?:color, name? }
 * Content packs can replace the procedural scene with their own draw function: level.draw(ctx2d, rnd, W, H) -> shapes[]
 */
(function () {
  'use strict';
  const W = 480, H = 360;
  const css = `
  .sd-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px;width:100%}
  .sd-pair{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
  .sd-pair canvas{width:min(46vw,(100vh - 150px)*1.333,620px);aspect-ratio:4/3;border-radius:12px;border:1px solid var(--line);
    box-shadow:var(--shadow);cursor:crosshair;background:#fff;touch-action:manipulation}
  @media (max-aspect-ratio:1/1){.sd-pair canvas{width:min(92vw,(50vh - 90px)*1.333)}}
  .sd-note{font-size:13px;color:var(--muted)}`;
  let styled = false;
  const PAL = ['#ff8a65', '#ffd54f', '#81c784', '#4fc3f7', '#9575cd', '#f06292', '#4db6ac', '#a1887f', '#90a4ae', '#ffb74d'];

  function drawShape(g, s) {
    if (s.gone) return;
    g.save(); g.translate(s.x, s.y); g.rotate(s.rot || 0); g.fillStyle = s.color; g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2;
    const r = s.r;
    g.beginPath();
    if (s.kind === 'circle') g.arc(0, 0, r, 0, Math.PI * 2);
    else if (s.kind === 'square') { const k = r * 0.85; g.roundRect ? g.roundRect(-k, -k, k * 2, k * 2, r * 0.25) : g.rect(-k, -k, k * 2, k * 2); }
    else if (s.kind === 'tri') { g.moveTo(0, -r); g.lineTo(r * 0.95, r * 0.75); g.lineTo(-r * 0.95, r * 0.75); g.closePath(); }
    else if (s.kind === 'star') { for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); }
    else if (s.kind === 'cat') { // cat face
      g.moveTo(-r, r * 0.6); g.lineTo(-r * 0.95, -r * 0.9); g.lineTo(-r * 0.35, -r * 0.45); g.lineTo(r * 0.35, -r * 0.45); g.lineTo(r * 0.95, -r * 0.9); g.lineTo(r, r * 0.6);
      g.quadraticCurveTo(0, r * 1.15, -r, r * 0.6); g.closePath();
    } else if (s.kind === 'heart') { g.moveTo(0, r * 0.8); g.bezierCurveTo(-r * 1.4, -r * 0.2, -r * 0.5, -r * 1.2, 0, -r * 0.35); g.bezierCurveTo(r * 0.5, -r * 1.2, r * 1.4, -r * 0.2, 0, r * 0.8); }
    g.fill(); g.stroke();
    if (s.kind === 'cat') { g.fillStyle = '#2b2b33'; g.beginPath(); g.arc(-r * 0.35, 0, r * 0.11, 0, 7); g.arc(r * 0.35, 0, r * 0.11, 0, 7); g.fill(); }
    g.restore();
  }

  MCW.genres.spotdiff = {
    start(ctx) {
      if (!styled) { document.head.appendChild(MCW.el('<style>' + css + '</style>')); styled = true; }
      const { app, stage, level } = ctx;
      const rnd = MCW.rng(level.seed || 7), pal = level.palette || PAL;
      const nShapes = level.shapes || 18, nDiff = Math.min(level.diffs || 5, nShapes - 2), maxMiss = level.mistakes || 5;
      const kinds = ['circle', 'square', 'tri', 'star', 'cat', 'heart'];
      // build left scene with low overlap
      const left = [];
      let tries = 0;
      while (left.length < nShapes && tries++ < 4000) {
        const r = 14 + rnd() * 26, x = r + 6 + rnd() * (W - 2 * r - 12), y = r + 6 + rnd() * (H - 2 * r - 12);
        if (left.some((s) => Math.hypot(s.x - x, s.y - y) < (s.r + r) * 0.9)) continue;
        left.push({ x, y, r, kind: kinds[Math.floor(rnd() * kinds.length)], color: pal[Math.floor(rnd() * pal.length)], rot: (rnd() - 0.5) * 0.8 });
      }
      const right = left.map((s) => Object.assign({}, s));
      // choose spread-out differences
      const diffs = [], order = left.map((_, i) => i).sort(() => rnd() - 0.5);
      for (const i of order) {
        if (diffs.length >= nDiff) break;
        if (diffs.some((d) => Math.hypot(d.x - left[i].x, d.y - left[i].y) < 70)) continue;
        const s = right[i], type = Math.floor(rnd() * 4);
        if (type === 0) s.gone = true;
        else if (type === 1) { const c = pal.filter((p) => p !== s.color); s.color = c[Math.floor(rnd() * c.length)]; }
        else if (type === 2) s.r = s.r > 26 ? s.r * 0.6 : s.r * 1.45;
        else s.kind = kinds.filter((k) => k !== s.kind)[Math.floor(rnd() * (kinds.length - 1))];
        diffs.push({ x: s.x, y: s.y, r: Math.max(26, left[i].r + 8), found: false });
      }
      const bgSeed = Math.floor(rnd() * 1e9);
      let misses = 0, hints = 0, done = false, clock, setFound, setMiss, setTime, flash = null, marks = [];
      const wrap = MCW.el('<div class="sd-wrap"><div class="sd-pair"><canvas></canvas><canvas></canvas></div><div class="sd-note"></div></div>');
      const [cA, cB] = wrap.querySelectorAll('canvas'); const note = wrap.querySelector('.sd-note');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      [cA, cB].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
      stage.appendChild(wrap);

      function background(g) {
        const r2 = MCW.rng(bgSeed);
        g.fillStyle = level.bg || '#fff8ef'; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(0,0,0,.035)';
        for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(r2() * W, r2() * H, 30 + r2() * 70, 0, 7); g.fill(); }
      }
      function draw() {
        [[cA, left], [cB, right]].forEach(([c, list]) => {
          const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
          background(g); list.forEach((s) => drawShape(g, s));
          g.lineWidth = 3.5;
          diffs.forEach((d) => { if (d.found) { g.strokeStyle = '#e53935'; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.stroke(); } });
          if (flash) { g.strokeStyle = '#ffb300'; g.setLineDash([6, 5]); g.beginPath(); g.arc(flash.x, flash.y, flash.r + 6, 0, 7); g.stroke(); g.setLineDash([]); }
          marks.forEach((m) => { g.strokeStyle = 'rgba(80,80,90,.8)'; g.beginPath(); g.moveTo(m.x - 9, m.y - 9); g.lineTo(m.x + 9, m.y + 9); g.moveTo(m.x + 9, m.y - 9); g.lineTo(m.x - 9, m.y + 9); g.stroke(); });
        });
        const rest = diffs.filter((d) => !d.found).length;
        note.textContent = app.L({ ja: '左右の絵の違いをクリック（残り ' + rest + '）', en: 'Click the differences between the pictures (' + rest + ' left)' });
        if (setFound) setFound(diffs.filter((d) => d.found).length + '/' + diffs.length);
      }
      function hit(x, y) {
        if (done) return;
        const d = diffs.find((q) => !q.found && Math.hypot(q.x - x, q.y - y) <= q.r);
        if (d) { d.found = true; app.sfx('good'); if (flash === d) flash = null; }
        else {
          misses++; app.sfx('bad'); setMiss(misses + '/' + maxMiss);
          const m = { x, y }; marks.push(m); setTimeout(() => { marks = marks.filter((q) => q !== m); draw(); }, 600);
          if (misses >= maxMiss) { done = true; clock.stop(); draw(); setTimeout(() => ctx.fail(app.L({ ja: 'ミスが多すぎました。', en: 'Too many mistakes.' })), 300); return; }
        }
        draw();
        if (diffs.every((q) => q.found)) {
          done = true; clock.stop();
          const penalty = misses + hints * 2;
          setTimeout(() => ctx.complete({ stars: MCW.starsBy(penalty, 0, 3), time: clock.get() }), 400);
        }
      }
      function onClick(e) {
        const r = e.currentTarget.getBoundingClientRect();
        hit(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
      }
      cA.addEventListener('click', onClick); cB.addEventListener('click', onClick);
      return {
        mount(hud) {
          setFound = MCW.chip(hud, 'target'); setMiss = MCW.chip(hud, 'miss'); setTime = MCW.chip(hud, 'clock');
          setMiss(misses + '/' + maxMiss); setTime(MCW.fmtTime(clock ? clock.get() : 0));
          if (!clock) clock = MCW.clock((t) => setTime(MCW.fmtTime(t)));
          draw();
        },
        hint() { const d = diffs.find((q) => !q.found); if (!d || done) return; hints++; flash = d; app.sfx('click'); draw(); },
        pause(p) { if (clock) clock.pause(p); },
        relang() { draw(); },
        destroy() { if (clock) clock.stop(); },
        qa: {
          progress: () => diffs.filter((d) => d.found).length / diffs.length,
          actions: () => { const o = []; for (let y = 30; y < H; y += 60) for (let x = 30; x < W; x += 60) o.push({ type: 'click', x, y }); return o; },
          act: (a) => (a.type === 'click' ? hit(a.x, a.y) : false),
          next: () => { const d = diffs.find((q) => !q.found); return d && !done ? { type: 'click', x: d.x, y: d.y } : null; }
        },
        solve() { diffs.forEach((d) => hit(d.x, d.y)); return done; },
        _diffs: diffs
      };
    }
  };
})();
