/* Automated playthrough test. Run: node games/escape-01/tests/playthrough.test.js [outDir] */
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const shotDir = process.argv[2];

// Every language must have exactly the same text keys and list lengths as Japanese.
async function checkStrings() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(URL);
  const problems = await page.evaluate(() => {
    const out = [];
    const walk = (a, b, p) => {
      if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) out.push(p + ' length'); else a.forEach((x, i) => walk(x, b[i], p + '[' + i + ']')); return; }
      if (a && typeof a === 'object') { for (const k of Object.keys(a)) { if (!(k in (b || {}))) out.push(p + '.' + k + ' missing'); else walk(a[k], b[k], p + '.' + k); } return; }
      if (typeof b !== 'string' || !b.trim()) out.push(p + ' empty');
    };
    for (const l of ['en', 'zh', 'ko']) walk(window.STRINGS.ja, window.STRINGS[l], l);
    return out;
  });
  // Language buttons switch the title text.
  await page.click('.lang[data-lang="ko"]');
  const koTitle = await page.textContent('#tTitle');
  await page.click('.lang[data-lang="zh"]');
  const zhTitle = await page.textContent('#tTitle');
  await browser.close();
  assert.deepStrictEqual(problems, [], 'string mismatch: ' + problems.join(', '));
  assert.strictEqual(koTitle, '마리와 시계공의 집'); assert.strictEqual(zhTitle, '玛丽与钟表匠之家');
  console.log('strings: 4 languages match');
}

async function run(lang) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL);
  await page.evaluate((l) => localStorage.setItem('mcw-escape01-prefs-v1', JSON.stringify({ lang: l, sound: false })), lang);
  await page.reload();

  const st = () => page.evaluate(() => window.__escape01.state());
  const hs = (id) => page.click(`[data-hs="${id}"]`);
  const item = (id) => page.click(`[data-item="${id}"]`);
  const use = async (it, target) => { await item(it); await hs(target); };
  const pad = async (code) => { for (const k of code) await page.click(`.key[data-key="${k}"]`); await page.click('.key[data-key="OK"]'); };
  const close = () => page.click('#viewClose');
  const msg = () => page.textContent('#msg');
  const shot = async (n) => { if (shotDir) { await page.waitForTimeout(450); } if (shotDir) await page.screenshot({ path: path.join(shotDir, `${lang}-${n}.png`) }); };

  await shot('01-title');
  await page.click('#btnNew');
  await shot('02-intro');
  await page.click('#btnStart');
  await shot('03-study');

  // Wrong actions first: must not break anything.
  await hs('doorK'); assert.ok((await msg()).length > 0);
  await hs('armchair');
  await hs('drawer'); await pad('1234'); assert.ok(!(await st()).f.drawerOpen, 'wrong code must not open'); await close();

  // 1. drawer code
  await hs('clock'); assert.ok((await msg()).length > 0, 'clock message'); await close();
  await hs('note'); await shot('04-note'); await close();
  await hs('shelf'); await shot('05-books'); await close();
  await hs('drawer'); await pad('3816');
  assert.ok((await st()).f.drawerOpen, 'drawer open');
  await hs('drawer'); assert.ok((await st()).inv.includes('smallKey'));
  // 2. cabinet
  await hs('flashlight');
  await use('flashlight', 'armchair'); // no battery yet
  assert.ok(!(await st()).f.gotKitchenKey);
  await use('smallKey', 'cabinet'); await hs('cabinet');
  let s = await st(); assert.ok(s.inv.includes('toy') && s.inv.includes('battery'));
  // 3. combine
  await item('battery'); await item('flashlight');
  assert.ok((await st()).inv.includes('flashOn'));
  // 4. armchair
  await hs('armchair'); // flashOn is already selected after combining
  assert.ok((await st()).inv.includes('kitchenKey'));
  // help screen usage
  await page.click('#btnHint'); await page.click('#hintMore'); await shot('06-hint'); await page.click('#hintClose');
  // 5. door
  await use('kitchenKey', 'doorK'); await hs('doorK');
  assert.strictEqual((await st()).room, 'kitchen');
  await shot('07-kitchen');
  // save / continue in the middle
  await page.click('#btnHome'); await page.click('#btnCont');
  assert.strictEqual((await st()).room, 'kitchen', 'continue restores room');
  // 6. Marie
  await hs('marie'); await use('toy', 'marie');
  s = await st(); assert.ok(s.f.marieDown && s.inv.includes('medal'));
  await item('medal'); await shot('08-medal'); await close(); await item('medal');
  await hs('fridge'); await shot('08b-fridge'); await close();
  // 7. symbol lock: wrong then right (moon, fish, paw, star from all paw)
  await hs('cupboard'); await page.click('#symOk'); assert.ok(!(await st()).f.cupboardOpen);
  const clicks = [1, 2, 0, 3];
  for (let i = 0; i < 4; i++) for (let c = 0; c < clicks[i]; c++) await page.click(`.symslot[data-i="${i}"]`);
  await shot('09-symbols');
  await page.click('#symOk'); assert.ok((await st()).f.cupboardOpen, 'cupboard open');
  await hs('cupboard'); assert.ok((await st()).inv.includes('magnet'), 'magnet from cupboard');
  await hs('vent'); // flavour only now
  await page.click('#navR');
  assert.strictEqual((await st()).room, 'hall');
  await shot('11-hall');
  // 8. shoe cabinet dial lock, deduced from the candles in the photo
  await hs('photo'); await shot('10-photo'); await close();
  await hs('shoes'); await page.click('#dialOk'); assert.ok(!(await st()).f.shoesOpen, 'wrong dial must not open');
  const dials = [2, 5, 1];
  for (let i = 0; i < 3; i++) for (let c = 0; c < dials[i]; c++) await page.click(`.dial[data-d="${i}"]`);
  await shot('10b-dial');
  await page.click('#dialOk'); assert.ok((await st()).f.shoesOpen, 'shoe cabinet open');
  await shot('10c-note'); await close();
  // 9. magnet + toy
  await item('magnet'); await item('toy');
  assert.ok((await st()).inv.includes('magnetStick'));
  await hs('umbrella'); // magnetStick still selected
  assert.ok((await st()).inv.includes('hallKey'));
  // 11 before 10: right code without key must not finish
  await hs('keypad'); await pad('0000'); await pad(''); await pad(lang === 'zh' || lang === 'ko' ? '2225' : '1025');
  s = await st(); assert.ok(s.f.codeOk && !s.f.done);
  // 10. key -> ending
  await use('hallKey', 'door');
  await page.waitForSelector('#ending.on');
  await shot('12-ending');
  const endText = await page.textContent('#endStats');
  assert.ok(/[0-9]+:[0-9]{2}/.test(endText));
  // save is cleared after clearing the game
  await page.click('#btnAgain');
  assert.ok(await page.isHidden('#btnCont'), 'continue hidden after clear');

  await browser.close();
  assert.deepStrictEqual(errors, [], 'no JS errors: ' + errors.join(' | '));
  console.log(`[${lang}] full playthrough OK`);
}

(async () => {
  await checkStrings();
  for (const lang of ['ja', 'en', 'zh', 'ko']) await run(lang);
  console.log('ALL PASSED');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
