MCW.boot({
  id: 'nyan-tiles',
  genre: 'puzzle',
  title: { ja: 'にゃんタイル', en: 'Nyan Tiles' },
  tagline: { ja: 'スライドとライト消し、2種類のパズルを8ステージ。', en: 'Two kinds of grid puzzles across 8 stages.' },
  howto: {
    ja: '・スライド：空きマスの隣のタイルをクリック（矢印キーでも可）して 1 から順に並べます。\n・ライト：押したマスと上下左右が切り替わります。全部消せばクリア。\n・少ない手数ほど星が増えます。H でヒント、R でやり直し、Esc で一時停止。',
    en: '• Slide: click a tile next to the gap (or use arrow keys) to put the numbers in order.\n• Lights: a press flips that cell and its neighbours. Turn them all off.\n• Fewer moves earn more stars. H = hint, R = restart, Esc = pause.'
  },
  accent: '#6c63ff',
  levels: [
    { type: 'slide', size: 3, shuffle: 18, seed: 11 },
    { type: 'lights', size: 4, shuffle: 3, seed: 12 },
    { type: 'slide', size: 3, shuffle: 40, seed: 13 },
    { type: 'lights', size: 5, shuffle: 5, seed: 14 },
    { type: 'slide', size: 4, shuffle: 50, seed: 15 },
    { type: 'lights', size: 5, shuffle: 8, seed: 16 },
    { type: 'slide', size: 4, shuffle: 110, seed: 17 },
    { type: 'lights', size: 6, shuffle: 10, seed: 18 }
  ]
});
