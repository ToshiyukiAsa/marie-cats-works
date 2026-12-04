// Build self-contained packages:  node studio/tools/build.mjs [id ...]   (no id = all games)
// Output: studio/dist/<id>/ (playable via file:// or any static host) and studio/dist/<id>-<version>-web.zip (itch.io upload)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, GAMES, DIST, listGames, readMeta, validate, writeCatalog, dirSize } from './lib.mjs';

const LIMIT_CRAZY = 50 * 1024 * 1024; // CrazyGames Basic Launch initial download limit
const ids = process.argv.slice(2).length ? process.argv.slice(2) : listGames();
writeCatalog();
let failed = 0;
for (const id of ids) {
  const errs = validate(id);
  if (errs.length) { failed++; console.error(`✗ ${id}\n  - ` + errs.join('\n  - ')); continue; }
  const m = readMeta(id), src = path.join(GAMES, id), out = path.join(DIST, id);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'engine'), { recursive: true });
  fs.mkdirSync(path.join(out, 'genres'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'engine', 'mcw.css'), path.join(out, 'engine', 'mcw.css'));
  fs.copyFileSync(path.join(ROOT, 'engine', 'mcw-core.js'), path.join(out, 'engine', 'mcw-core.js'));
  fs.copyFileSync(path.join(ROOT, 'genres', m.genre + '.js'), path.join(out, 'genres', m.genre + '.js'));
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (e.name === 'notes' || e.name === 'game.json') continue; // internal planning notes never ship
    if (e.name === 'index.html') {
      const html = fs.readFileSync(path.join(src, e.name), 'utf8').replaceAll('../../engine/', 'engine/').replaceAll('../../genres/', 'genres/')
        .replace(/<title>.*?<\/title>/, `<title>${m.title.en} | ${m.title.ja}</title>`);
      fs.writeFileSync(path.join(out, 'index.html'), html);
    } else fs.cpSync(path.join(src, e.name), path.join(out, e.name), { recursive: true });
  }
  // every local reference in index.html must exist
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const missing = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map((x) => x[1]).filter((p) => !/^[a-z]+:/.test(p) && !fs.existsSync(path.join(out, p)));
  if (missing.length) { failed++; console.error(`✗ ${id}: missing files ${missing.join(', ')}`); continue; }
  const size = dirSize(out);
  const zip = path.join(DIST, `${id}-${m.version}-web.zip`);
  fs.rmSync(zip, { force: true });
  execFileSync('zip', ['-qr', zip, '.'], { cwd: out });
  const warn = size > LIMIT_CRAZY ? '  ⚠ over CrazyGames 50MB limit' : '';
  console.log(`✓ ${id} ${m.version}  ${(size / 1024).toFixed(1)} KB  → ${path.relative(process.cwd(), zip)}${warn}`);
}
process.exit(failed ? 1 : 0);
