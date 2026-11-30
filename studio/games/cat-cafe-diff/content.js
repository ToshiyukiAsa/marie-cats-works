MCW.boot({
  id: 'cat-cafe-diff',
  genre: 'spotdiff',
  title: { ja: 'ねこカフェ間違い探し', en: 'Cat Café Differences' },
  tagline: { ja: '左右の絵の違いを見つけよう。ミスは5回まで。', en: 'Find every difference. Five mistakes allowed.' },
  howto: {
    ja: '・左右どちらの絵をクリックしてもOK。\n・色・形・大きさが変わったもの、消えたものを探します。\n・ミスやヒントが少ないほど星が増えます。H でヒント。',
    en: '• Click on either picture.\n• Look for changed colours, shapes, sizes, or missing things.\n• Fewer mistakes and hints earn more stars. H = hint.'
  },
  accent: '#f06292',
  levels: [
    { seed: 101, shapes: 14, diffs: 3 },
    { seed: 102, shapes: 18, diffs: 4 },
    { seed: 103, shapes: 22, diffs: 5 },
    { seed: 104, shapes: 24, diffs: 5, bg: '#f1f8e9' },
    { seed: 105, shapes: 28, diffs: 6, bg: '#e3f2fd' },
    { seed: 106, shapes: 30, diffs: 7, mistakes: 4, bg: '#fff3e0' }
  ]
});
