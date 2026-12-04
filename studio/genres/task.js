/* Genre: task — satisfying "work" games: cleaning / scrubbing with the right tool.
 * level: { seed, scene?:'room'|'kitchen'|'bath', dirt:[{ type:'dust'|'stain'|'mud', count }], target?:0.97, parSeconds?, name? }
 * Tools: cloth (dust), sponge (stain), brush (mud). Wrong tool = no effect + gentle tip.
 */
(function () {
  'use strict';
  const W = 640, H = 400, CELL = 8, GW = W / CELL, GH = H / CELL;
  const TOOLS = {
    cloth: { name: { ja: '雑巾', en: 'Cloth' }, cleans: 'dust', r: 34, power: 1,
      art: '<rect x="18" y="30" width="64" height="44" rx="10" fill="#7ec8e3"/><path d="M18 46h64M18 60h64" stroke="#5aa9c6" stroke-width="4"/>' },
    sponge: { name: { ja: 'スポンジ', en: 'Sponge' }, cleans: 'stain', r: 26, power: 1,
      art: '<rect x="20" y="34" width="60" height="22" rx="6" fill="#4caf50"/><rect x="20" y="52" width="60" height="18" rx="6" fill="#ffd54f"/><circle cx="35" cy="62" r="3" fill="#e0b52f"/><circle cx="55" cy="64" r="3" fill="#e0b52f"/>' },
    brush: { name: { ja: 'ブラシ', en: 'Brush' }, cleans: 'mud', r: 22, power: 1,
      art: '<rect x="22" y="26" width="56" height="20" rx="8" fill="#a1785a"/><path d="M28 46v26M36 46v26M44 46v26M52 46v26M60 46v26M68 46v26" stroke="#e8d8b0" stroke-width="5" stroke-linecap="round"/>' }
  };
  const DIRT = { dust: { hp: 1, color: [150, 140, 125] }, stain: { hp: 3, color: [120, 90, 40] }, mud: { hp: 4, color: [92, 64, 40] } };
  const css = `
  .tk-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px;width:100%}
  .tk-area{position:relative;width:min(92vw,(100vh - 180px)*1.6,1000px);aspect-ratio:16/10;border-radius:14px;overflow:hidden;box-shadow:var(--shadow);border:1px solid var(--line);
    cursor:none;touch-action:none}
  .tk-area canvas{position:absolute;inset:0;width:100%;height:100%}
  .tk-area canvas+canvas{filter:blur(2px)}
  .tk-cur{position:absolute;pointer-events:none;border:2px solid rgba(255,255,255,.9);border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.35);transform:translate(-50%,-50%);display:none}
  .tk-tools{display:flex;gap:6px;align-items:center;padding:6px 10px;border-radius:12px;background:var(--surface);border:1px solid var(--line)}
  .tk-tool{display:flex;align-items:center;gap:6px;height:44px;padding:0 10px 0 4px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);cursor:pointer;font-size:13px;font-weight:600}
  .tk-tool svg{width:36px;height:36px}
  .tk-tool.sel{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
  .tk-bar{width:120px;height:8px;border-radius:99px;background:var(--surface-2);overflow:hidden;margin-left:6px}
  .tk-bar i{display:block;height:100%;background:var(--good);width:0;transition:width .2s}`;
  let styled = false;

  function paintScene(g, kind, rnd) {
    const sc = { room: ['#efe6d8', '#c9a77c', '#b08d63'], kitchen: ['#e8f1f2', '#d9d2c5', '#bfb6a6'], bath: ['#e3f2fd', '#ffffff', '#cfd8dc'] }[kind] || ['#efe6d8', '#c9a77c', '#b08d63'];
    g.fillStyle = sc[0]; g.fillRect(0, 0, W, H * 0.55);
    g.fillStyle = sc[1]; g.fillRect(0, H * 0.55, W, H * 0.45);
    g.strokeStyle = sc[2]; g.lineWidth = 2;
    const tile = kind === 'room' ? 80 : 50;
    for (let x = 0; x <= W; x += tile) { g.beginPath(); g.moveTo(x, H * 0.55); g.lineTo(x, H); g.stroke(); }
    for (let y = H * 0.55; y <= H; y += tile / 2) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // furniture silhouettes
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(60, 50, 150, 100); g.strokeStyle = '#8aa'; g.strokeRect(60, 50, 150, 100);
    g.beginPath(); g.moveTo(135, 50); g.lineTo(135, 150); g.moveTo(60, 100); g.lineTo(210, 100); g.stroke();
    g.fillStyle = kind === 'bath' ? '#ffffff' : '#9c7b5b'; g.fillRect(380, 120, 200, 110);
    g.fillStyle = kind === 'bath' ? '#b3e5fc' : '#7d6147'; g.fillRect(392, 132, 176, 22);
    g.fillStyle = '#e57373'; g.beginPath(); g.arc(470 + rnd() * 30, 100, 18, 0, 7); g.fill();
    g.fillStyle = '#81c784'; g.fillRect(250, 160, 26, 60); g.beginPath(); g.arc(263, 150, 26, 0, 7); g.fill();
  }

  MCW.genres.task = {
    start(ctx) {
      if (!styled) { document.head.appendChild(MCW.el('<style>' + css + '</style>')); styled = true; }
      const { app, stage, level } = ctx;
      const rnd = MCW.rng(level.seed || 3), target = level.target || 0.97;
      const tools = Object.keys(TOOLS).filter((k) => (level.dirt || []).some((d) => d.type === TOOLS[k].cleans));
      let tool = tools[0], done = false, clock, setTime, setPct, down = false, lastTip = 0, lastScrub = 0;
      const hp = new Float32Array(GW * GH), maxhp = new Float32Array(GW * GH), type = new Array(GW * GH).fill(null), wgt = new Float32Array(GW * GH);
      (level.dirt || []).forEach((d) => {
        for (let k = 0; k < (d.count || 6); k++) {
          const cx = 4 + rnd() * (GW - 8), cy = 4 + rnd() * (GH - 8), rx = 3 + rnd() * 6, ry = 2 + rnd() * 5;
          for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
            if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
            const f = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (f > 1) continue;
            const i = y * GW + x; type[i] = d.type; hp[i] = maxhp[i] = DIRT[d.type].hp; wgt[i] = Math.max(wgt[i], 1 - f * 0.65);
          }
        }
      });
      let total = 0; for (let i = 0; i < hp.length; i++) total += maxhp[i];
      const wrap = MCW.el('<div class="tk-wrap"><div class="tk-area"><canvas></canvas><canvas></canvas><div class="tk-cur"></div></div><div class="tk-tools"></div></div>');
      const area = wrap.querySelector('.tk-area'), [cBase, cDirt] = area.querySelectorAll('canvas'), cur = wrap.querySelector('.tk-cur'), toolsEl = wrap.querySelector('.tk-tools');
      cBase.width = W; cBase.height = H; cDirt.width = GW; cDirt.height = GH;
      stage.appendChild(wrap);
      paintScene(cBase.getContext('2d'), level.scene || 'room', MCW.rng((level.seed || 3) + 1));
      const gd = cDirt.getContext('2d'), img = gd.createImageData(GW, GH);

      function drawDirt() { // one pixel per cell, scaled up with smoothing → soft natural-looking grime
        const d = img.data;
        for (let i = 0; i < hp.length; i++) {
          const t = type[i], p = i * 4, c = t ? DIRT[t].color : [0, 0, 0];
          d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2];
          d[p + 3] = t && hp[i] > 0 ? Math.round(255 * wgt[i] * (0.45 + 0.55 * hp[i] / maxhp[i])) : 0;
        }
        gd.putImageData(img, 0, 0);
      }
      function pct() { let s = 0; for (let i = 0; i < hp.length; i++) s += hp[i]; return total ? 1 - s / total : 1; }
      function updatePct() { const p = pct(); if (setPct) setPct(Math.floor(p * 100) + '%'); const bar = toolsEl.querySelector('.tk-bar i'); if (bar) bar.style.width = Math.min(100, (p / target) * 100) + '%'; return p; }
      function scrub(px, py) {
        if (done) return;
        const T = TOOLS[tool], r = T.r / CELL, cx = px / CELL, cy = py / CELL; let hitWrong = false, changed = false;
        for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          if (x < 0 || y < 0 || x >= GW || y >= GH || (x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
          const i = y * GW + x; if (!type[i] || hp[i] <= 0) continue;
          if (type[i] === T.cleans) { hp[i] = Math.max(0, hp[i] - 0.34 * T.power); changed = true; } else hitWrong = true;
        }
        const now = performance.now();
        if (changed) { drawDirt(); if (now - lastScrub > 70) { app.sfx('scrub'); lastScrub = now; } }
        if (hitWrong && !changed && now - lastTip > 2500) {
          lastTip = now;
          const need = Object.keys(TOOLS).find((k) => TOOLS[k].cleans !== T.cleans && tools.includes(k));
          if (need) app.toast(app.L({ ja: 'この汚れには「' + TOOLS[need].name.ja + '」が効きそう', en: 'Try the ' + TOOLS[need].name.en + ' on this one' }));
        }
        if (updatePct() >= target) finish();
      }
      function finish() {
        done = true; clock.stop();
        for (let i = 0; i < hp.length; i++) hp[i] = 0; drawDirt(); updatePct(); app.sfx('good');
        const t = clock.get(), par = (level.parSeconds || 60) * 1000;
        setTimeout(() => ctx.complete({ stars: MCW.starsBy(t, par, par * 1.6), time: t }), 500);
      }
      function pos(e) { const r = area.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H, e.clientX - r.left, e.clientY - r.top, r.width / W]; }
      area.addEventListener('pointerdown', (e) => { down = true; area.setPointerCapture(e.pointerId); const p = pos(e); scrub(p[0], p[1]); });
      area.addEventListener('pointerup', () => { down = false; });
      area.addEventListener('pointerleave', () => { cur.style.display = 'none'; });
      area.addEventListener('pointermove', (e) => {
        const p = pos(e), d = TOOLS[tool].r * 2 * p[4];
        Object.assign(cur.style, { display: 'block', left: p[2] + 'px', top: p[3] + 'px', width: d + 'px', height: d + 'px' });
        if (down) scrub(p[0], p[1]);
      });
      function renderTools() {
        toolsEl.innerHTML = '';
        tools.forEach((k, n) => {
          const b = MCW.el('<button class="tk-tool' + (k === tool ? ' sel' : '') + '"><svg viewBox="0 0 100 100">' + TOOLS[k].art + '</svg><span></span></button>');
          b.querySelector('span').textContent = app.L(TOOLS[k].name) + ' (' + (n + 1) + ')';
          b.addEventListener('click', () => { app.sfx('click'); tool = k; renderTools(); });
          toolsEl.appendChild(b);
        });
        toolsEl.appendChild(MCW.el('<div class="tk-bar"><i></i></div>')); updatePct();
      }
      return {
        mount(hud) { setPct = MCW.chip(hud, 'sparkle'); setTime = MCW.chip(hud, 'clock'); setTime(MCW.fmtTime(clock ? clock.get() : 0)); if (!clock) clock = MCW.clock((t) => setTime(MCW.fmtTime(t))); renderTools(); drawDirt(); },
        key(e) { const n = +e.key; if (n >= 1 && n <= tools.length) { tool = tools[n - 1]; app.sfx('click'); renderTools(); } },
        hint() { // point at the dirtiest remaining spot and name the tool for it
          let best = -1; for (let i = 0; i < hp.length; i++) if (hp[i] > 0 && (best < 0 || hp[i] > hp[best])) best = i;
          if (best < 0) return;
          const k = Object.keys(TOOLS).find((t) => TOOLS[t].cleans === type[best]);
          const r = area.getBoundingClientRect(), s = r.width / W;
          Object.assign(cur.style, { display: 'block', left: ((best % GW) * CELL + 4) * s + 'px', top: (Math.floor(best / GW) * CELL + 4) * s + 'px', width: 60 * s + 'px', height: 60 * s + 'px' });
          app.toast(app.L({ ja: 'ここに汚れ → ' + TOOLS[k].name.ja, en: 'Dirt here → ' + TOOLS[k].name.en }));
        },
        pause(p) { if (clock) clock.pause(p); },
        relang() { renderTools(); },
        destroy() { if (clock) clock.stop(); },
        qa: {
          progress: () => Math.min(1, pct() / target),
          actions: () => { const o = []; tools.forEach((t) => { for (let y = 40; y < H; y += 80) for (let x = 40; x < W; x += 80) o.push({ type: 'scrub', tool: t, x, y }); }); return o; },
          act: (a) => { if (a.type !== 'scrub') return false; if (a.tool && tools.includes(a.tool)) tool = a.tool; scrub(a.x, a.y); },
          next: () => { if (done) return null; for (let j = 0; j < hp.length; j++) if (hp[j] > 0) return { type: 'scrub', tool: Object.keys(TOOLS).find((t) => TOOLS[t].cleans === type[j]), x: (j % GW) * CELL + 4, y: Math.floor(j / GW) * CELL + 4 }; return null; }
        },
        solve() { // sweep every dirty cell with the matching tool
          let guard = 20000;
          while (!done && guard-- > 0) {
            let i = -1; for (let j = 0; j < hp.length; j++) if (hp[j] > 0) { i = j; break; }
            if (i < 0) break;
            tool = Object.keys(TOOLS).find((t) => TOOLS[t].cleans === type[i]);
            scrub((i % GW) * CELL + 4, Math.floor(i / GW) * CELL + 4);
          }
          return done;
        }
      };
    }
  };
})();
