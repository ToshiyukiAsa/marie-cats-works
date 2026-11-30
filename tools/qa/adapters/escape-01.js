// マリーと時計職人の家(escape-01) 用テストアダプタ: 画面の要素をクリックして遊ぶ。ゲーム本体は変更しない。
(() => {
  const q = (sel) => document.querySelector(sel);
  const vis = (el) => { if (!el || el.hidden) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const screen = () => { const e = document.querySelector('.screen.on'); return e ? e.id : 'none'; };
  const overlayOpen = () => !!document.querySelector('.overlay.on');
  const st = () => (window.__escape01 && window.__escape01.state()) || null;
  // 正解手順(設計書の「進行」と同じ順)
  const hs = (id) => `[data-hs="${id}"]`, it = (id) => `[data-item="${id}"]`, key = (k) => `.key[data-key="${k}"]`, sym = (i) => `.symslot[data-i="${i}"]`, dial = (i) => `.dial[data-d="${i}"]`;
  const ROUTE = [
    '#btnNew', '#btnStart',
    hs('drawer'), key('3'), key('8'), key('1'), key('6'), key('OK'), hs('drawer'),
    hs('flashlight'), it('smallKey'), hs('cabinet'), hs('cabinet'),
    it('battery'), it('flashlight'), hs('armchair'),
    it('kitchenKey'), hs('doorK'), hs('doorK'),
    hs('marie'), it('toy'), hs('marie'),
    hs('cupboard'), sym(0), sym(1), sym(1), sym(3), sym(3), sym(3), '#symOk', hs('cupboard'),
    '#navR', hs('shoes'), dial(0), dial(0), dial(1), dial(1), dial(1), dial(1), dial(1), dial(2), '#dialOk', '#viewClose',
    it('magnet'), it('toy'), hs('umbrella'),
    hs('keypad'), key('1'), key('0'), key('2'), key('5'), key('OK'),
    it('hallKey'), hs('door'),
  ];
  let ptr = 0;
  window.QA = {
    meta: { title: 'マリーと時計職人の家', genre: '脱出', endings: ['escaped'], save: true, maxSteps: 1500 },
    state() {
      const s = st(), sc = screen(), end = sc === 'ending';
      const flags = s ? Object.values(s.f || {}).filter(Boolean).length : 0;
      return { scene: sc === 'game' && s ? `game:${s.room}` : sc, ended: end, ending: end ? 'escaped' : null, progress: end ? 1 : Math.min(0.99, flags / 14) };
    },
    actions() {
      const sc = screen();
      if (sc === 'title') return ['#btnNew'].concat(vis(q('#btnCont')) ? ['#btnCont'] : []);
      if (sc === 'intro') return ['#btnStart'];
      if (sc !== 'game') return [];
      const pick = (sel) => [...document.querySelectorAll(sel)].filter(vis).map((e) => {
        for (const a of ['data-hs', 'data-item', 'data-key', 'data-i', 'data-d']) if (e.hasAttribute(a)) return `${e.tagName.toLowerCase()}[${a}="${e.getAttribute(a)}"]`.replace(/^\w+/, e.classList.contains('key') ? '.key' : e.classList.contains('dial') ? '.dial' : e.classList.contains('symslot') ? '.symslot' : '');
        return '#' + e.id;
      });
      if (overlayOpen()) return pick('.overlay.on button');
      return pick('#scene [data-hs], #inv [data-item], #navL, #navR, #btnHint');
    },
    act(sel) {
      const el = q(sel);
      if (!el) throw new Error('要素が見つからない: ' + sel);
      // SVG のホットスポットにも効くよう、実際のクリックと同じイベントを送る
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    },
    solve() { if (screen() === 'title') ptr = 0; return ptr < ROUTE.length ? ROUTE[ptr++] : null; },
    continue() { const b = q('#btnCont'); if (vis(b)) b.click(); },
  };
})();
