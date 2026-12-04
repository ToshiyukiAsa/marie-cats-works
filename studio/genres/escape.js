/* Genre: escape — point-and-click room escape driven entirely by data.
 * level: {
 *   start:'viewId',
 *   items:{ id:{ name:{ja,en}, art:'<svg inner, viewBox 0 0 100 100>' } },
 *   views:{ id:{ name, bg:'css background', left?:'viewId', right?:'viewId',
 *     objects:[ { id, x,y,w,h (percent of room), art?:'svg inner', label?, if?:cond,
 *                 use?:'itemId', onUse?:action, on?:action | [action...] } ] } },
 *   hints:[ { if?:cond, text:{ja,en} } ],         // first matching hint is shown
 *   solution:[ { view, obj, item?, code? } ]       // used by automated tests to prove the room is solvable
 * }
 * cond  : { flag:'a' } | { not:'a' } | { has:'item' } | { all:[cond...] }
 * action: { if?:cond, say?, give?, take?:true, set?, unset?, code?:{ answer, onOk:action }, goto?, win?, sfx? }
 */
(function () {
  'use strict';
  const css = `
  .es-wrap{display:flex;flex-direction:column;gap:8px;align-items:center;padding:10px;width:100%;height:100%;justify-content:center}
  .es-room{position:relative;width:min(92vw,(100vh - 190px)*1.6,1100px);aspect-ratio:16/10;border-radius:14px;overflow:hidden;
    box-shadow:var(--shadow);border:1px solid var(--line)}
  .es-obj{position:absolute;border:0;padding:0;background:transparent;cursor:pointer;border-radius:8px;transition:filter .15s,transform .15s}
  .es-obj:hover{filter:brightness(1.15) drop-shadow(0 0 6px rgba(255,255,255,.45))}
  .es-obj svg{width:100%;height:100%;display:block;overflow:visible}
  .es-obj.hint{outline:3px dashed var(--warn);outline-offset:3px}
  .es-nav{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:64px;border:0;border-radius:10px;
    background:rgba(0,0,0,.28);color:#fff;cursor:pointer;display:grid;place-items:center}
  .es-nav:hover{background:rgba(0,0,0,.45)} .es-nav svg{width:22px;height:22px}
  .es-nav.l{left:8px} .es-nav.r{right:8px} .es-nav.r svg{transform:scaleX(-1)}
  .es-vname{position:absolute;left:10px;top:8px;font-size:12px;color:#fff;background:rgba(0,0,0,.3);padding:2px 8px;border-radius:6px}
  .es-say{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);max-width:86%;background:rgba(15,18,28,.88);color:#fff;
    padding:9px 14px;border-radius:10px;font-size:14px;line-height:1.6;pointer-events:none;transition:opacity .2s}
  .es-inv{display:flex;gap:6px;align-items:center;min-height:56px;padding:6px 10px;background:var(--surface);border:1px solid var(--line);
    border-radius:12px;width:min(92vw,(100vh - 190px)*1.6,1100px)}
  .es-inv .lab{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--muted);margin-right:4px}
  .es-inv .lab svg{width:16px;height:16px}
  .es-item{width:44px;height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);cursor:pointer;padding:5px}
  .es-item.sel{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
  .es-item svg{width:100%;height:100%}
  .es-iname{font-size:13px;color:var(--muted);margin-left:auto}
  .es-pad{display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center}
  .es-pad button{height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);font-size:18px;font-weight:700;cursor:pointer}
  .es-disp{font:700 26px ui-monospace,monospace;letter-spacing:.3em;padding:6px;border-radius:10px;background:var(--surface-2);min-height:46px}`;
  let styled = false;

  MCW.genres.escape = {
    start(ctx) {
      if (!styled) { document.head.appendChild(MCW.el('<style>' + css + '</style>')); styled = true; }
      const { app, stage, level } = ctx;
      const flags = new Set(), inv = [];
      let view = level.start, sel = null, done = false, clock, setTime, sayTimer, hintObj = null, solIdx = 0, codeOpen = null;
      const wrap = MCW.el('<div class="es-wrap"><div class="es-room"></div><div class="es-inv"></div></div>');
      const room = wrap.querySelector('.es-room'), invEl = wrap.querySelector('.es-inv');
      stage.appendChild(wrap);

      function codeIsOpen() { if (codeOpen && !document.querySelector('.es-disp')) codeOpen = null; return !!codeOpen; }
      function test(c) {
        if (!c) return true;
        if (c.all) return c.all.every(test);
        if (c.flag) return flags.has(c.flag);
        if (c.not) return !flags.has(c.not);
        if (c.has) return inv.includes(c.has);
        return true;
      }
      function say(text) {
        let el = room.querySelector('.es-say');
        if (!el) { el = MCW.el('<div class="es-say" role="status"></div>'); room.appendChild(el); }
        el.textContent = app.L(text); el.style.opacity = 1;
        clearTimeout(sayTimer); sayTimer = setTimeout(() => { el.style.opacity = 0; }, 3200);
      }
      function run(a, usedItem) {
        if (Array.isArray(a)) { const m = a.find((x) => test(x.if)); if (m) run(m, usedItem); return; }
        if (!a || !test(a.if)) return;
        if (a.code) { askCode(a.code, usedItem); if (a.say) say(a.say); return; }
        if (a.take && usedItem) { inv.splice(inv.indexOf(usedItem), 1); sel = null; }
        if (a.give && !inv.includes(a.give)) { inv.push(a.give); app.sfx('pickup'); }
        if (a.set) [].concat(a.set).forEach((f) => flags.add(f));
        if (a.unset) [].concat(a.unset).forEach((f) => flags.delete(f));
        if (a.sfx) app.sfx(a.sfx); else if (!a.give) app.sfx('click');
        if (a.goto) view = a.goto;
        hintObj = null; render();
        if (a.say) say(a.say);
        if (a.win) win();
      }
      function askCode(code, usedItem) {
        let val = '';
        const len = String(code.answer).length;
        const m = MCW.el('<div><h2></h2><div class="es-disp"></div><div class="es-pad"></div><div class="row"></div></div>');
        m.querySelector('h2').textContent = app.L(code.title || { ja: '暗証番号', en: 'Passcode' });
        const disp = m.querySelector('.es-disp'), pad = m.querySelector('.es-pad');
        const upd = () => { disp.textContent = val.padEnd(len, '・'); };
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].forEach((k) => {
          const b = document.createElement('button'); b.textContent = k; pad.appendChild(b);
          b.addEventListener('click', () => {
            app.sfx('click');
            if (k === 'C') val = ''; else if (k === 'OK') submit(); else if (val.length < len) val += k;
            upd();
          });
        });
        function submit() {
          if (val === String(code.answer)) { codeOpen = null; const s = (level.solution || [])[solIdx]; if (s && s.code) solIdx++; app.closeModal(); app.sfx('good'); run(code.onOk, usedItem); }
          else { app.sfx('bad'); app.shake(disp); val = ''; }
        }
        const cancel = document.createElement('button'); cancel.className = 'mcw-btn'; cancel.textContent = app.t('close');
        cancel.addEventListener('click', () => { codeOpen = null; app.closeModal(); }); m.querySelector('.row').appendChild(cancel);
        upd(); codeOpen = code; app.modal(m); askCode.submit = (v) => { val = v; submit(); };
      }
      function clickObj(o) {
        if (done) return;
        if (sel) {
          if (o.use === sel) { run(o.onUse, sel); return; }
          app.sfx('bad'); say({ ja: 'ここでは使えないようだ。', en: "That doesn't work here." }); return;
        }
        if (o.on) run(o.on); else if (o.use) say(o.need || { ja: '何かが必要みたいだ。', en: 'You need something for this.' });
      }
      function render() {
        const v = level.views[view];
        room.innerHTML = '';
        room.style.background = v.bg || '#30343f';
        room.appendChild(MCW.el('<div class="es-vname"></div>')); room.lastChild.textContent = app.L(v.name);
        (v.objects || []).forEach((o) => {
          if (!test(o.if)) return;
          const b = MCW.el('<button class="es-obj"></button>');
          Object.assign(b.style, { left: o.x + '%', top: o.y + '%', width: o.w + '%', height: o.h + '%' });
          const lab = app.L(o.label); if (lab) { b.title = lab; b.setAttribute('aria-label', lab); }
          if (o.art) b.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + o.art + '</svg>';
          if (hintObj === o.id) b.classList.add('hint');
          b.addEventListener('click', () => clickObj(o));
          room.appendChild(b);
        });
        if (v.left) nav('l', v.left); if (v.right) nav('r', v.right);
        invEl.innerHTML = '<span class="lab">' + MCW.icon('bag') + app.L({ ja: '持ち物', en: 'Items' }) + '</span>';
        inv.forEach((id) => {
          const it = level.items[id];
          const b = MCW.el('<button class="es-item' + (sel === id ? ' sel' : '') + '"><svg viewBox="0 0 100 100">' + it.art + '</svg></button>');
          b.title = app.L(it.name);
          b.addEventListener('click', () => { app.sfx('click'); sel = sel === id ? null : id; render(); });
          invEl.appendChild(b);
        });
        const nm = MCW.el('<span class="es-iname"></span>');
        nm.textContent = sel ? app.L({ ja: '使う：', en: 'Using: ' }) + app.L(level.items[sel].name) : '';
        invEl.appendChild(nm);
      }
      function nav(side, to) {
        const b = MCW.el('<button class="es-nav ' + side + '">' + MCW.icon('back') + '</button>');
        b.setAttribute('aria-label', app.L(level.views[to].name));
        b.addEventListener('click', () => { if (done) return; app.sfx('step'); view = to; sel = null; hintObj = null; render(); });
        room.appendChild(b);
      }
      function win() {
        done = true; clock.stop();
        const t = clock.get(), par = (level.parSeconds || 240) * 1000;
        setTimeout(() => ctx.complete({ stars: MCW.starsBy(t, par, par * 2) - (hintsUsed > 2 ? 1 : 0) || 1, time: t, title: app.L(level.winTitle) || undefined }), 600);
      }
      let hintsUsed = 0;
      return {
        mount(hud) { setTime = MCW.chip(hud, 'clock'); setTime(MCW.fmtTime(clock ? clock.get() : 0)); if (!clock) { clock = MCW.clock((t) => setTime(MCW.fmtTime(t))); render(); } },
        hint() {
          const h = (level.hints || []).find((x) => test(x.if));
          if (!h) return;
          hintsUsed++; if (h.obj && h.view === view) { hintObj = h.obj; render(); }
          say(h.text);
        },
        pause(p) { if (clock) clock.pause(p); },
        relang() { render(); },
        destroy() { if (clock) clock.stop(); clearTimeout(sayTimer); },
        qa: {
          progress: () => (done ? 1 : solIdx / Math.max(1, (level.solution || []).length)),
          actions: () => {
            if (codeIsOpen()) return [{ type: 'code', length: String(codeOpen.answer).length }];
            const v = level.views[view], o = [];
            (v.objects || []).filter((x) => test(x.if)).forEach((x) => { o.push({ type: 'click', view, obj: x.id }); inv.forEach((it) => o.push({ type: 'click', view, obj: x.id, item: it })); });
            if (v.left) o.push({ type: 'nav', to: v.left }); if (v.right) o.push({ type: 'nav', to: v.right });
            return o;
          },
          act: (a) => {
            if (a.type === 'code') { if (!codeIsOpen()) return false; askCode.submit(String(a.value || '')); return; }
            if (codeOpen) { codeOpen = null; app.closeModal(); }
            if (a.type === 'nav') { if (!level.views[a.to]) return false; view = a.to; sel = null; render(); return; }
            if (a.type !== 'click') return false;
            if (a.view && level.views[a.view]) view = a.view;
            if (a.item && !inv.includes(a.item)) return false;
            sel = a.item || null; render();
            const o = level.views[view].objects.find((x) => x.id === a.obj && test(x.if)); if (!o) return false;
            const s = (level.solution || [])[solIdx];
            clickObj(o);
            if (s && !s.code && s.view === view && s.obj === a.obj && (s.item || null) === (a.item || null)) solIdx++;
          },
          next: () => {
            if (done) return null;
            const s = (level.solution || [])[solIdx]; if (!s) return null;
            if (codeIsOpen() && s.code) return { type: 'code', value: String(s.code) };
            return { type: 'click', view: s.view, obj: s.obj, item: s.item };
          }
        },
        solve() { // replay the scripted solution through the same click handlers a player uses
          for (const s of level.solution || []) {
            view = s.view; sel = s.item || null; render();
            const o = level.views[view].objects.find((x) => x.id === s.obj && test(x.if));
            if (!o) return 'missing:' + s.view + '/' + s.obj;
            clickObj(o);
            if (s.code) askCode.submit(String(s.code));
          }
          return done;
        }
      };
    }
  };
})();
