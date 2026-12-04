// Automated play-test of built games:  node studio/tools/test.mjs [id ...]
// For each game: no console errors, every stage clears through window.QA.solve(), progress is saved across reload,
// language switch works, story endings reachable, and a random "monkey" run raises no errors. Saves screenshots for store pages.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { DIST, listGames } from './lib.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : listGames();
const shots = path.join(DIST, 'screenshots');
fs.mkdirSync(shots, { recursive: true });
const browser = await chromium.launch();
let fails = 0;

async function open(id, ctx) {
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(pathToFileURL(path.join(DIST, id, 'index.html')).href);
  await page.waitForFunction(() => window.QA);
  return { page, errors };
}
async function playThrough(page, maxSteps = 4000) {
  // drives QA.solve() → QA.act() until every stage is cleared or a stage fails
  return page.evaluate(async (maxSteps) => {
    const cleared = [];
    for (let i = 0; i < maxSteps; i++) {
      const s = QA.state();
      if (s.ended && !s.cleared) return { ok: false, why: 'stage failed', s, cleared };
      if (s.ended && s.cleared && !cleared.includes(s.level)) cleared.push(s.level);
      if (cleared.length === s.levels) return { ok: true, cleared, steps: i };
      const a = QA.solve();
      if (!a) { await new Promise((r) => setTimeout(r, 120)); continue; } // waiting for a clear animation
      QA.act(a);
      if (i % 25 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    return { ok: false, why: 'step limit', s: QA.state(), cleared };
  }, maxSteps);
}

for (const id of ids) {
  const res = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const { page, errors } = await open(id, ctx);
  const genre = await page.evaluate(() => QA.state().genre);
  await page.screenshot({ path: path.join(shots, `${id}-title.png`) });
  // first stage screenshot (store page material)
  await page.evaluate(() => QA.act({ type: 'play', level: 0 }));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(shots, `${id}-play.png`) });
  // language switch keeps the game running
  await page.keyboard.press('Escape');
  const langBtn = page.locator('.mcw-seg button', { hasText: 'English' });
  res.push(['settings opens', await langBtn.count() === 1]);
  if (await langBtn.count()) await langBtn.click();
  res.push(['language → en', await page.evaluate(() => document.documentElement.lang === 'en' && QA.state().scene === 'play')]);
  // full play-through
  const run = await playThrough(page);
  res.push(['all stages cleared via QA', run.ok, run.ok ? `${run.cleared.length} stage(s), ${run.steps} steps` : JSON.stringify(run).slice(0, 300)]);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(shots, `${id}-clear.png`) });
  // progress survives reload
  await page.reload(); await page.waitForFunction(() => window.QA);
  const saved = await page.evaluate(() => { try { return Object.keys(JSON.parse(localStorage.getItem('mcw:' + QA.state().game)).progress || {}).length; } catch (e) { return -1; } });
  const levels = await page.evaluate(() => MCW.debug.levels.length);
  res.push(['progress saved after reload', saved === levels, `${saved}/${levels}`]);
  if (genre === 'story') { // reach every ending by trying each first choice path
    const endings = await page.evaluate(async () => {
      const found = new Set();
      const nodes = MCW.debug.levels[0].nodes, total = Object.values(nodes).filter((n) => n.ending).length;
      for (let trial = 0; trial < 64 && found.size < total; trial++) {
        QA.act({ type: 'play', level: 0 });
        let bits = trial, guard = 300;
        while (!QA.state().ended && guard-- > 0) {
          const acts = QA.actions();
          const a = acts[0].type === 'choose' ? acts[bits % acts.length] : acts[0];
          if (acts[0].type === 'choose') bits = Math.floor(bits / acts.length);
          QA.act(a);
        }
        if (QA.state().endingId) found.add(QA.state().endingId);
      }
      const declared = QA.meta.endings;
      return { found: declared.filter((e) => found.has(e)).length, total: declared.length };
    });
    res.push(['all endings reachable', endings.found === endings.total, `${endings.found}/${endings.total}`]);
  }
  // monkey test: random legal actions must never throw
  const monkey = await page.evaluate(async () => {
    let seed = 42; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    let n = 0;
    for (let k = 0; k < 600; k++) {
      const acts = QA.actions(); if (!acts.length) { await new Promise((r) => setTimeout(r, 50)); continue; }
      const a = Object.assign({}, acts[Math.floor(rnd() * acts.length)]);
      if (a.type === 'code') a.value = String(Math.floor(rnd() * 10 ** a.length)).padStart(a.length, '0');
      try { QA.act(a); n++; } catch (e) { return { ok: false, err: String(e), a }; }
      if (k % 30 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    return { ok: true, n };
  });
  res.push(['monkey test (600 random actions)', monkey.ok, monkey.ok ? monkey.n + ' actions' : JSON.stringify(monkey)]);
  res.push(['QA.reset clears progress', await page.evaluate(() => { QA.reset(); const s = QA.state(); let p = -1; try { p = Object.keys(JSON.parse(localStorage.getItem('mcw:' + s.game)).progress || {}).length; } catch (e) { p = 0; } return s.scene === 'title' && p === 0 && QA.meta.maxSteps > 0; })]);
  // narrow window (small laptop) — no horizontal overflow on the title screen
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.evaluate(() => MCW.debug.title());
  res.push(['fits 1024×600', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)]);
  const errs = errors.concat(await page.evaluate(() => QA.state().errors));
  res.push(['no console/page errors', errs.length === 0, errs.slice(0, 3).join(' | ')]);
  await ctx.close();
  const bad = res.filter((r) => !r[1]);
  if (bad.length) fails++;
  console.log(`${bad.length ? '✗' : '✓'} ${id} (${genre})`);
  for (const [name, ok, info] of res) console.log(`   ${ok ? 'ok  ' : 'FAIL'} ${name}${info ? '  — ' + info : ''}`);
}
await browser.close();
console.log(fails ? `\n${fails} game(s) failed` : '\nall games passed');
process.exit(fails ? 1 : 0);
