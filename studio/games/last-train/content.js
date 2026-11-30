MCW.boot({
  id: 'last-train',
  genre: 'story',
  theme: 'dark',
  ambient: 'horror',
  title: { ja: '終電のあと', en: 'After the Last Train' },
  tagline: { ja: '5分で読める短編ホラー。エンディングは4つ。', en: 'A five-minute horror short with four endings.' },
  howto: {
    ja: '・クリック、Space、Enter で文章を進めます。\n・選択肢によって結末が変わります。全エンディングを集めよう。\n・突然の音と画面の揺れがあります。',
    en: '• Click, Space or Enter to advance.\n• Your choices change the ending. Collect them all.\n• Contains sudden sounds and screen shake.'
  },
  accent: '#b71c1c',
  levels: [{
    start: 's1',
    nodes: {
      s1: { bg: 'station', text: { ja: '気がつくと、終電はとっくに出ていた。\n無人のホームに、蛍光灯が一本だけ瞬いている。', en: 'When I looked up, the last train was long gone.\nOne fluorescent light flickered over the empty platform.' }, effect: 'flicker', next: 's2' },
      s2: { bg: 'station', text: { ja: 'そのとき、来るはずのない電車の音が近づいてきた。', en: 'Then I heard a train approaching. There should be no more trains.' }, sfx: 'step', next: 's3' },
      s3: { bg: 'train', text: { ja: '扉が開く。車内には誰もいない。\n行き先表示は、真っ黒に塗りつぶされている。', en: 'The doors slide open. Nobody inside.\nThe destination sign is painted solid black.' },
        choices: [
          { text: { ja: '乗る', en: 'Get on' }, goto: 'r1' },
          { text: { ja: '乗らずに改札へ向かう', en: 'Walk to the ticket gates instead' }, goto: 'g1' }
        ] },
      r1: { bg: 'train', text: { ja: '座席に腰を下ろすと、扉が音もなく閉まった。\n窓の外は、見覚えのない暗闇だけが流れていく。', en: 'I sat down and the doors closed without a sound.\nOnly an unfamiliar darkness slid past the windows.' }, effect: 'dark', next: 'r2' },
      r2: { bg: 'train', speaker: { ja: '車内放送', en: 'Announcement' }, text: { ja: '「次は……終点。終点は、あなたの、降りる駅です」', en: '"Next stop… the end of the line. The end of the line is… yours."' }, effect: 'flicker',
        choices: [
          { text: { ja: '非常ボタンを押す', en: 'Press the emergency button' }, goto: 'r3' },
          { text: { ja: '目を閉じてやり過ごす', en: 'Close my eyes and wait' }, goto: 'r5' }
        ] },
      r3: { bg: 'red', text: { ja: 'ボタンを押した瞬間、車内の照明がすべて赤に変わった。', en: 'The moment I pressed it, every light in the car turned red.' }, effect: 'scare', next: 'r4' },
      r4: { bg: 'red', speaker: { ja: '？？？', en: '???' }, text: { ja: '「お客さま。途中下車は、できません」', en: '"Passenger. You may not get off early."' }, effect: 'shake',
        ending: { id: 'bad', title: { ja: 'END 1：途中下車禁止', en: 'END 1: No Early Exits' }, stars: 1 } },
      r5: { bg: 'dawn', text: { ja: '揺れが止まり、まぶたの裏が明るくなる。\n目を開けると、そこは見慣れた自宅の最寄り駅だった。始発の時刻だ。', en: 'The rocking stopped and light pressed against my eyelids.\nI opened them at my own home station. It was time for the first train.' },
        ending: { id: 'good', title: { ja: 'END 2：始発', en: 'END 2: First Train' }, good: true } },
      g1: { bg: 'corridor', text: { ja: '階段を上る。後ろで電車の扉が閉まる音がした。\n改札の向こうに、駅員らしき人影が立っている。', en: 'I climbed the stairs. Behind me the train doors shut.\nBeyond the gates stood a figure in a station uniform.' }, sfx: 'step',
        choices: [
          { text: { ja: '話しかける', en: 'Speak to the figure' }, goto: 'g2' },
          { text: { ja: '別の出口を探す', en: 'Look for another exit' }, goto: 'g3', set: 'cautious' }
        ] },
      g2: { bg: 'corridor', speaker: { ja: '駅員', en: 'Station staff' }, text: { ja: '「……乗らなかったんですね」\n振り向いたその顔には、目も口もなかった。', en: '"…So you didn\'t get on."\nWhen it turned, it had no eyes and no mouth.' }, effect: 'scare',
        ending: { id: 'faceless', title: { ja: 'END 3：のっぺらぼうの改札', en: 'END 3: The Faceless Gate' }, stars: 2 } },
      g3: { bg: 'night', text: { ja: '非常口の緑のランプを頼りに歩く。\n外の冷たい空気が、こんなにありがたいと思ったことはない。', en: 'I followed the green glow of the emergency exit.\nCold night air had never felt so welcome.' }, next: 'g4' },
      g4: { bg: 'night', text: { ja: '振り返ると、駅の明かりはもう消えていた。\n……さっきの電車は、本当に来たのだろうか。', en: 'When I looked back, the station lights were already out.\n…Had that train really come at all?' },
        ending: { id: 'nightwind', title: { ja: 'END 4：夜風', en: 'END 4: Night Air' }, good: true } }
    }
  }]
});
