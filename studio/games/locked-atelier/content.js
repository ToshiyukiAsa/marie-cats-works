MCW.boot({
  id: 'locked-atelier',
  genre: 'escape',
  title: { ja: '閉ざされたアトリエ', en: 'The Locked Atelier' },
  tagline: { ja: '猫好きの画家の部屋から脱出しよう。', en: 'Escape from a cat-loving painter\'s studio.' },
  howto: {
    ja: '・気になる所をクリックして調べます。左右の矢印で移動。\n・持ち物をクリックして選び、使いたい場所をクリック。\n・H でヒント、Esc で一時停止。',
    en: '• Click anything that looks interesting. Use the side arrows to move.\n• Select an item, then click where to use it.\n• H = hint, Esc = pause.'
  },
  accent: '#c58b4c',
  levels: [{
    parSeconds: 180,
    winTitle: { ja: '脱出成功！', en: 'You escaped!' },
    start: 'desk',
    items: {
      smallKey: { name: { ja: '小さな鍵', en: 'Small key' }, art: '<circle cx="30" cy="50" r="16" fill="none" stroke="#e0b43c" stroke-width="9"/><path d="M46 50h40M74 50v14M84 50v10" stroke="#e0b43c" stroke-width="9" stroke-linecap="round"/>' },
      screwdriver: { name: { ja: 'ドライバー', en: 'Screwdriver' }, art: '<rect x="12" y="40" width="34" height="20" rx="8" fill="#e53935"/><path d="M46 50h38" stroke="#9aa4b1" stroke-width="7" stroke-linecap="round"/>' },
      doorKey: { name: { ja: '扉の鍵', en: 'Door key' }, art: '<circle cx="28" cy="50" r="18" fill="none" stroke="#8d6e63" stroke-width="10"/><path d="M46 50h42M70 50v16M82 50v12" stroke="#8d6e63" stroke-width="10" stroke-linecap="round"/>' }
    },
    views: {
      desk: {
        name: { ja: '机', en: 'Desk' }, right: 'shelf',
        bg: 'linear-gradient(180deg,#e8dcc8 0%,#dccfb8 60%,#a7845c 60%,#8a6a46 100%)',
        objects: [
          { id: 'window', x: 8, y: 8, w: 26, h: 34, label: { ja: '窓', en: 'Window' },
            art: '<rect x="2" y="2" width="96" height="96" rx="4" fill="#bfe3f5" stroke="#8a6a46" stroke-width="6"/><path d="M50 2v96M2 50h96" stroke="#8a6a46" stroke-width="5"/>',
            on: { say: { ja: '窓ははめ殺しだ。外は夕暮れ。', en: 'The window is sealed shut. It is dusk outside.' } } },
          { id: 'desk', x: 40, y: 50, w: 52, h: 36, label: { ja: '机', en: 'Desk' },
            art: '<rect x="0" y="0" width="100" height="18" rx="3" fill="#6d4c33"/><rect x="6" y="18" width="10" height="82" fill="#5b3f2a"/><rect x="84" y="18" width="10" height="82" fill="#5b3f2a"/>',
            on: { say: { ja: '使い込まれた木の机。', en: 'A well-used wooden desk.' } } },
          { id: 'drawer', x: 56, y: 57, w: 20, h: 12, label: { ja: '引き出し', en: 'Drawer' }, use: 'smallKey',
            art: '<rect x="2" y="4" width="96" height="92" rx="6" fill="#8b5e3c" stroke="#5b3f2a" stroke-width="5"/><circle cx="50" cy="50" r="9" fill="#e0b43c"/>',
            need: { ja: '引き出しには小さな鍵穴がある。', en: 'The drawer has a tiny keyhole.' },
            onUse: { take: true, give: 'screwdriver', set: 'drawerOpen', say: { ja: '開いた！ 中にドライバーが入っていた。', en: 'It opens! There is a screwdriver inside.' } },
            on: [{ if: { flag: 'drawerOpen' }, say: { ja: '引き出しは空っぽだ。', en: 'The drawer is empty.' } }] },
          { id: 'easel', x: 6, y: 46, w: 24, h: 44, label: { ja: 'キャンバス', en: 'Canvas' },
            art: '<path d="M20 100L50 0L80 100" stroke="#6d4c33" stroke-width="5" fill="none"/><rect x="12" y="10" width="76" height="56" fill="#fffaf0" stroke="#6d4c33" stroke-width="4"/><path d="M28 56l10-22 8 10 6-12 8 14 10-4" fill="none" stroke="#5c6bc0" stroke-width="4"/><circle cx="66" cy="26" r="7" fill="#ffb74d"/>',
            on: { say: { ja: '描きかけの猫の絵。裏に「ミミへ」と書いてある。', en: 'An unfinished cat painting. "For Mimi" is written on the back.' } } }
        ]
      },
      shelf: {
        name: { ja: '本棚', en: 'Bookshelf' }, left: 'desk', right: 'door',
        bg: 'linear-gradient(180deg,#e4d7c2 0%,#d9caaf 62%,#9c7a55 62%,#80623f 100%)',
        objects: [
          { id: 'books', x: 10, y: 10, w: 40, h: 46, label: { ja: '本棚', en: 'Shelf' },
            art: '<rect x="0" y="0" width="100" height="100" fill="#6d4c33"/><rect x="6" y="6" width="88" height="40" fill="#3e2b1d"/><rect x="6" y="54" width="88" height="40" fill="#3e2b1d"/><rect x="10" y="10" width="10" height="36" fill="#ef5350"/><rect x="22" y="14" width="9" height="32" fill="#42a5f5"/><rect x="33" y="10" width="12" height="36" fill="#66bb6a"/><rect x="12" y="58" width="12" height="36" fill="#ffca28"/><rect x="26" y="62" width="9" height="32" fill="#ab47bc"/>',
            on: { say: { ja: '猫の飼い方の本がたくさん並んでいる。', en: 'Lots of books on caring for cats.' } } },
          { id: 'bowl', x: 60, y: 74, w: 14, h: 12, label: { ja: '猫の餌皿', en: 'Cat bowl' }, if: { not: 'bowlMoved' },
            art: '<path d="M4 30h92l-10 60H14z" fill="#ff8a80" stroke="#c62828" stroke-width="4"/><text x="50" y="72" font-size="30" text-anchor="middle" fill="#fff" font-family="sans-serif">MIMI</text>',
            on: { give: 'smallKey', set: 'bowlMoved', say: { ja: '餌皿の下に小さな鍵があった！', en: 'A small key was hidden under the bowl!' } } },
          { id: 'safe', x: 58, y: 30, w: 26, h: 30, label: { ja: '金庫', en: 'Safe' }, if: { not: 'safeOpen' },
            art: '<rect x="2" y="2" width="96" height="96" rx="8" fill="#607d8b" stroke="#37474f" stroke-width="5"/><circle cx="50" cy="50" r="20" fill="#cfd8dc" stroke="#37474f" stroke-width="5"/><path d="M50 32v8" stroke="#37474f" stroke-width="5"/>',
            on: { code: { answer: '0724', title: { ja: '金庫（4桁）', en: 'Safe (4 digits)' }, onOk: { set: 'safeOpen', give: 'doorKey', sfx: 'good', say: { ja: '金庫が開いた！ 扉の鍵を手に入れた。', en: 'The safe opens! You got the door key.' } } } } },
          { id: 'safeOpen', x: 58, y: 30, w: 26, h: 30, label: { ja: '金庫', en: 'Safe' }, if: { flag: 'safeOpen' },
            art: '<rect x="2" y="2" width="96" height="96" rx="8" fill="#263238" stroke="#37474f" stroke-width="5"/>',
            on: { say: { ja: '金庫は空だ。', en: 'The safe is empty.' } } }
        ]
      },
      door: {
        name: { ja: '扉', en: 'Door' }, left: 'shelf',
        bg: 'linear-gradient(180deg,#ded3c0 0%,#d3c4aa 64%,#977552 64%,#7a5c3b 100%)',
        objects: [
          { id: 'door', x: 36, y: 10, w: 28, h: 72, label: { ja: '扉', en: 'Door' }, use: 'doorKey',
            art: '<rect x="2" y="2" width="96" height="96" rx="3" fill="#8d6e63" stroke="#4e342e" stroke-width="5"/><rect x="14" y="10" width="72" height="34" fill="none" stroke="#5d4037" stroke-width="4"/><rect x="14" y="52" width="72" height="38" fill="none" stroke="#5d4037" stroke-width="4"/><circle cx="82" cy="52" r="5" fill="#e0b43c"/>',
            need: { ja: '鍵がかかっている。', en: 'It is locked.' },
            onUse: { take: true, win: true, sfx: 'good', say: { ja: 'カチャリ。扉が開いた！', en: 'Click. The door opens!' } } },
          { id: 'vent', x: 74, y: 16, w: 14, h: 12, label: { ja: '通気口', en: 'Vent' }, use: 'screwdriver', if: { not: 'ventOpen' },
            art: '<rect x="2" y="2" width="96" height="96" rx="6" fill="#b0bec5" stroke="#607d8b" stroke-width="5"/><path d="M14 30h72M14 50h72M14 70h72" stroke="#607d8b" stroke-width="6"/><circle cx="10" cy="10" r="5" fill="#455a64"/><circle cx="90" cy="90" r="5" fill="#455a64"/>',
            need: { ja: 'ネジで固定されている。', en: 'It is screwed shut.' },
            onUse: { set: 'ventOpen', say: { ja: 'ネジを外した。中に紙切れがある。', en: 'You remove the screws. There is a scrap of paper inside.' } } },
          { id: 'memo', x: 74, y: 16, w: 14, h: 12, label: { ja: 'メモ', en: 'Note' }, if: { flag: 'ventOpen' },
            art: '<rect x="2" y="2" width="96" height="96" rx="6" fill="#37474f"/><rect x="18" y="22" width="64" height="56" fill="#fffde7" transform="rotate(-6 50 50)"/>',
            on: { say: { ja: 'メモ「ミミの誕生日は 7月24日」', en: 'Note: "Mimi\'s birthday is July 24 (07/24)"' } } },
          { id: 'clock', x: 12, y: 14, w: 14, h: 22, label: { ja: '時計', en: 'Clock' },
            art: '<circle cx="50" cy="50" r="46" fill="#fff" stroke="#5d4037" stroke-width="6"/><path d="M50 50V22M50 50l18 10" stroke="#333" stroke-width="5" stroke-linecap="round"/>',
            on: { say: { ja: '時計は止まっている。', en: 'The clock has stopped.' } } }
        ]
      }
    },
    hints: [
      { if: { all: [{ not: 'bowlMoved' }] }, view: 'shelf', obj: 'bowl', text: { ja: '猫の餌皿、動かせそうだ。', en: 'That cat bowl looks movable.' } },
      { if: { all: [{ not: 'drawerOpen' }] }, view: 'desk', obj: 'drawer', text: { ja: '小さな鍵は机の引き出しに合いそう。', en: 'The small key might fit the desk drawer.' } },
      { if: { all: [{ not: 'ventOpen' }] }, view: 'door', obj: 'vent', text: { ja: 'ドライバーで扉の横の通気口を開けよう。', en: 'Use the screwdriver on the vent by the door.' } },
      { if: { all: [{ not: 'safeOpen' }] }, view: 'shelf', obj: 'safe', text: { ja: '金庫の番号は、ミミの誕生日（4桁）。', en: "The safe code is Mimi's birthday (4 digits)." } },
      { text: { ja: '扉の鍵で扉を開けよう！', en: 'Open the door with the door key!' }, view: 'door', obj: 'door' }
    ],
    solution: [
      { view: 'shelf', obj: 'bowl' },
      { view: 'desk', obj: 'drawer', item: 'smallKey' },
      { view: 'door', obj: 'vent', item: 'screwdriver' },
      { view: 'door', obj: 'memo' },
      { view: 'shelf', obj: 'safe', code: '0724' },
      { view: 'door', obj: 'door', item: 'doorKey' }
    ]
  }]
});
