MCW.boot({
  id: 'tidy-paws',
  genre: 'task',
  title: { ja: 'おそうじ肉球', en: 'Tidy Paws' },
  tagline: { ja: '汚れに合った道具で、部屋をピカピカに。', en: 'Pick the right tool and make every room sparkle.' },
  howto: {
    ja: '・ドラッグしてこすると汚れが落ちます。\n・ほこり＝雑巾、シミ＝スポンジ、泥＝ブラシ。数字キー 1〜3 で持ち替え。\n・早く終わるほど星が増えます。H で汚れの場所を表示。',
    en: '• Drag to scrub.\n• Dust = cloth, stains = sponge, mud = brush. Number keys 1–3 switch tools.\n• Finish faster for more stars. H shows remaining dirt.'
  },
  accent: '#26a69a',
  levels: [
    { seed: 21, scene: 'room', dirt: [{ type: 'dust', count: 6 }], parSeconds: 25 },
    { seed: 22, scene: 'kitchen', dirt: [{ type: 'dust', count: 5 }, { type: 'stain', count: 4 }], parSeconds: 45 },
    { seed: 23, scene: 'bath', dirt: [{ type: 'stain', count: 6 }, { type: 'mud', count: 3 }], parSeconds: 60 },
    { seed: 24, scene: 'room', dirt: [{ type: 'dust', count: 6 }, { type: 'stain', count: 4 }, { type: 'mud', count: 4 }], parSeconds: 80 }
  ]
});
