// Scaffold a new game:  node studio/tools/new-game.mjs <id> <genre> "<日本語タイトル>" "<English title>"
import fs from 'node:fs';
import path from 'node:path';
import { GAMES, GENRES, writeCatalog } from './lib.mjs';

const [id, genre, ja = '新しいゲーム', en = 'New Game'] = process.argv.slice(2);
if (!id || !GENRES.includes(genre)) { console.error('usage: new-game.mjs <id> <' + GENRES.join('|') + '> [ja title] [en title]'); process.exit(1); }
if (!/^[a-z0-9-]+$/.test(id)) { console.error('id: lowercase letters, digits, hyphens only'); process.exit(1); }
const dir = path.join(GAMES, id);
if (fs.existsSync(dir)) { console.error('already exists: ' + dir); process.exit(1); }

const LEVELS = {
  puzzle: `[
    { type: 'slide', size: 3, shuffle: 20, seed: 1 },
    { type: 'lights', size: 4, shuffle: 4, seed: 2 }
  ]`,
  spotdiff: `[
    { seed: 1, shapes: 16, diffs: 4 },
    { seed: 2, shapes: 22, diffs: 5 }
  ]`,
  task: `[
    { seed: 1, scene: 'room', dirt: [{ type: 'dust', count: 6 }], parSeconds: 30 },
    { seed: 2, scene: 'kitchen', dirt: [{ type: 'dust', count: 4 }, { type: 'stain', count: 4 }], parSeconds: 50 }
  ]`,
  story: `[{
    start: 'a',
    nodes: {
      a: { bg: 'night', text: { ja: '物語の始まり。', en: 'The story begins.' }, choices: [
        { text: { ja: '進む', en: 'Go on' }, goto: 'b' },
        { text: { ja: '戻る', en: 'Turn back' }, goto: 'c' } ] },
      b: { bg: 'dawn', text: { ja: '夜が明けた。', en: 'Dawn breaks.' }, ending: { id: 'good', title: { ja: 'END 1', en: 'END 1' }, good: true } },
      c: { bg: 'red', effect: 'scare', text: { ja: '……！', en: '…!' }, ending: { id: 'bad', title: { ja: 'END 2', en: 'END 2' }, stars: 1 } }
    }
  }]`,
  escape: `[{
    start: 'room', parSeconds: 120,
    items: { key: { name: { ja: '鍵', en: 'Key' }, art: '<circle cx="30" cy="50" r="16" fill="none" stroke="#e0b43c" stroke-width="9"/><path d="M46 50h40" stroke="#e0b43c" stroke-width="9"/>' } },
    views: { room: { name: { ja: '部屋', en: 'Room' }, bg: '#d8cbb7', objects: [
      { id: 'box', x: 20, y: 60, w: 16, h: 16, label: { ja: '箱', en: 'Box' }, if: { not: 'got' }, art: '<rect x="5" y="5" width="90" height="90" fill="#a1785a"/>',
        on: { give: 'key', set: 'got', say: { ja: '鍵を見つけた。', en: 'You found a key.' } } },
      { id: 'door', x: 60, y: 15, w: 22, h: 65, label: { ja: '扉', en: 'Door' }, use: 'key', art: '<rect x="2" y="2" width="96" height="96" fill="#8d6e63"/>',
        onUse: { take: true, win: true } } ] } },
    hints: [ { if: { not: 'got' }, view: 'room', obj: 'box', text: { ja: '箱を調べよう。', en: 'Check the box.' } }, { text: { ja: '扉に鍵を使おう。', en: 'Use the key on the door.' }, view: 'room', obj: 'door' } ],
    solution: [ { view: 'room', obj: 'box' }, { view: 'room', obj: 'door', item: 'key' } ]
  }]`
};

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${id}</title>
<link rel="stylesheet" href="../../engine/mcw.css">
</head>
<body>
<noscript>JavaScript is required.</noscript>
<script src="../../engine/mcw-core.js"></script>
<script src="../../genres/${genre}.js"></script>
<script src="content.js"></script>
</body>
</html>
`);
fs.writeFileSync(path.join(dir, 'content.js'), `MCW.boot({
  id: '${id}',
  genre: '${genre}',
  title: { ja: ${JSON.stringify(ja)}, en: ${JSON.stringify(en)} },
  tagline: { ja: 'ひとことで魅力を伝える説明', en: 'One-line pitch' },
  howto: { ja: '遊び方を書く', en: 'How to play' },
  accent: '#5b6cff',${genre === 'story' ? "\n  theme: 'dark',\n  ambient: 'horror'," : ''}
  levels: ${LEVELS[genre]}
});
`);
fs.writeFileSync(path.join(dir, 'game.json'), JSON.stringify({
  id, version: '0.1.0', genre, title: { ja, en }, description: { ja: '（ストア用の説明文）', en: '(store description)' },
  tags: [genre], languages: ['ja', 'en'], status: 'dev', price: 'free', targets: ['itch', 'crazygames', 'msstore'], contentNotes: [],
  credits: 'Marie Cats Works'
}, null, 2) + '\n');
fs.mkdirSync(path.join(dir, 'notes'), { recursive: true });
for (const f of ['brief.md', 'retro.md']) fs.copyFileSync(path.join(GAMES, '..', 'docs', 'templates', f), path.join(dir, 'notes', f));
writeCatalog();
console.log('created ' + path.relative(process.cwd(), dir) + '\nnext: edit content.js and notes/brief.md, then  node studio/tools/build.mjs ' + id + ' && node studio/tools/test.mjs ' + id);
