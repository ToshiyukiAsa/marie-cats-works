// 夜番(yoruban) 用テストアダプタ: ゲームのデバッグ口 window.__yoruban を使って window.QA を提供する。
// ゲーム本体は変更しない。各操作は画面のボタンと同じ処理を呼び、1手ごとにゲーム内時間を進める(人の操作速度の代わり)。
(() => {
  const CAT = { a: 'a', m: 'm', c: 'c', v: 's', f: 's', g: 's' };
  const Y = () => window.__yoruban;
  const $ = (id) => document.getElementById(id);
  const screen = () => { const e = document.querySelector('.scr.show'); return e ? e.id : (Y() && Y().S ? 'play' : 'none'); };
  const advance = (sec) => { for (let t = 0; t < sec; t += 0.1) { const y = Y(); if (!y.S || y.S.over || y.S.paused) break; y.step(0.1); } };
  const isGood = () => { const txt = $('endTitle').textContent; return Object.values(Y().TXT).some((L) => L && L.endGoodT === txt); };
  const roomObj = (act) => { const y = Y(); if (!y.ST) return null; for (let i = 0; i < y.ST.rooms.length; i++) { const o = y.RD[y.ST.rooms[i].id].objs.find((x) => x.act === act); if (o) return { o, i }; } return null; };
  const has = (m) => { const y = Y(); return y.ST && (y.ST.mech || []).includes(m); };
  const tab = (i) => { const b = document.querySelectorAll('#tabs .tab')[i]; if (b) b.click(); };
  window.QA = {
    meta: { title: '夜番 YORUBAN', genre: 'ホラー/異変探し', endings: ['good', 'normal'], maxSteps: 6000 },
    state() {
      const y = Y(), sc = screen(), S = y && y.S;
      const end = sc === 'sEnd', over = sc === 'sOver';
      const n = end ? 5 : S ? S.n : 0;
      return {
        scene: sc, level: n ? n - 1 : 0, levels: 5, ended: end || over, cleared: end ? true : over ? false : undefined,
        ending: end ? (isGood() ? 'good' : 'normal') : over ? 'fail' : null,
        progress: end ? 1 : S ? Math.min(1, ((n - 1) + S.time / (40 * 6)) / 5) : 0,
        pressure: S ? Math.round(S.pres) : null, anomalies: y ? y.anom.size : 0,
      };
    },
    actions() {
      const sc = screen(), y = Y(), S = y && y.S;
      if (sc === 'sTitle') return [{ t: 'click', id: 'newBtn' }];
      if (sc === 'sBrief') return [{ t: 'click', id: 'goBtn' }];
      if (sc === 'sClear') return [{ t: 'click', id: 'nextNightBtn' }, { t: 'click', id: 'clearRetry' }];
      if (sc === 'sOver' || sc === 'sEnd') return [];
      if (sc === 'sPause') return [{ t: 'click', id: 'resumeBtn' }];
      if (sc !== 'play' || !S || S.over) return [{ t: 'tick', s: 0.5 }];
      if (S.tut >= 0) return [{ t: 'click', id: 'tutSkip' }];
      const acts = [{ t: 'wait', s: 1 }, { t: 'wait', s: 3 }, { t: 'room', i: (S.room + 1) % y.ST.rooms.length }, { t: 'room', i: (S.room + y.ST.rooms.length - 1) % y.ST.rooms.length }];
      for (const [a, m] of [['phone', 'phone'], ['charger', 'dark'], ['breaker', 'blackout']]) if (has(m)) acts.push({ t: 'use', act: a });
      for (let gx = 1; gx <= 4; gx++) for (let gy = 1; gy <= 2; gy++) for (const c of ['a', 'm', 'c', 's']) acts.push({ t: 'report', x: Math.round(320 / 5 * gx), y: Math.round(180 / 3 * gy), cat: c });
      return acts;
    },
    act(a) {
      const y = Y();
      if (a.t === 'click') { $(a.id).click(); return; }
      if (a.t === 'wait') { advance(a.s); return; }
      if (a.t === 'tick') { if (y.S) for (let t = 0; t < a.s; t += 0.1) y.step(0.1); return; } // 演出(ゲームオーバー等)を進める
      if (a.t === 'room') { tab(a.i); advance(0.4); return; }
      if (a.t === 'use') { const r = roomObj(a.act); if (r) { if (y.S.room !== r.i) tab(r.i); y.interact(r.o); } advance(0.4); return; }
      if (a.t === 'report') { y.openPop(a.x, a.y); y.choose(a.cat); advance(0.6); return; }
      throw new Error('unknown action ' + JSON.stringify(a));
    },
    // 攻略: 停電→ブレーカー、電池切れ→充電、異変があれば最も古いものを正しい種類で報告、無ければ待つ
    solve() {
      const sc = screen(), y = Y(), S = y && y.S;
      if (sc === 'sTitle') return { t: 'click', id: 'newBtn' };
      if (sc === 'sBrief') return { t: 'click', id: 'goBtn' };
      if (sc === 'sClear') return { t: 'click', id: 'nextNightBtn' };
      if (sc === 'sPause') return { t: 'click', id: 'resumeBtn' };
      if (sc !== 'play' || !S || S.over) return { t: 'tick', s: 0.5 };
      if (S.tut >= 0) return { t: 'click', id: 'tutSkip' };
      if (S.blackout && has('blackout')) return { t: 'use', act: 'breaker' };
      if (has('dark') && S.bat < 25) return { t: 'use', act: 'charger' };
      const list = [...y.anom.entries()].sort((p, q) => p[1].since - q[1].since);
      if (list.length) {
        const [o, an] = list[0];
        if (o.ri !== S.room) return { t: 'room', i: o.ri };
        let w = o.w, h = o.h, x = o.x + (an.type === 'v' ? an.dx : 0), yy = o.y;
        if (an.type === 'g') { w *= 1.3; h *= 1.3; x = o.x + o.w / 2 - w / 2; yy = o.y + o.h - h; }
        return { t: 'report', x: Math.round(x + w / 2), y: Math.round(yy + h / 2), cat: CAT[an.type] };
      }
      return { t: 'wait', s: 1 };
    },
  };
})();
