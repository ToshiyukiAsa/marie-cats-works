#!/usr/bin/env node
// AI社員テストプレイ・ハーネス
// ゲームを実ブラウザ(Chromium)で起動し、エンディング到達・全エンディング探索・
// バグ検出(例外/コンソールエラー/読込失敗/ソフトロック/セーブ破損)・表示崩れ・
// フレームレートを自動で確認し、採点付きレポートを出力する。
//
// 使い方:
//   node tools/qa/playtest.mjs <ゲームのフォルダ> [--runs 30] [--max-steps 3000] [--out qa-reports] [--locale ja-JP|en-US]
//   node tools/qa/playtest.mjs --all <ゲームを並べたフォルダ>
// 終了コード: 重大バグ(critical)があれば 1、なければ 0。

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// ローカルの node_modules か、グローバル(NODE_PATH)の playwright を使う
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opt = { locale: 'ja-JP', runs: 30, maxSteps: 3000, out: 'qa-reports', all: null, targets: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--runs') opt.runs = Number(args[++i]);
  else if (a === '--max-steps') opt.maxSteps = Number(args[++i]);
  else if (a === '--out') opt.out = args[++i];
  else if (a === '--all') opt.all = args[++i];
  else if (a === '--locale') opt.locale = args[++i];
  else if (a === '--adapter') opt.adapter = args[++i];
  else opt.targets.push(a);
}
if (opt.all) {
  for (const d of fs.readdirSync(opt.all, { withFileTypes: true })) {
    if (fs.existsSync(path.join(opt.all, d.name, 'index.html'))) {
      opt.targets.push(path.join(opt.all, d.name));
    }
  }
}
if (!opt.targets.length) {
  console.error('使い方: node tools/qa/playtest.mjs <ゲームのフォルダ> [--runs N] [--max-steps N] [--out DIR]');
  process.exit(2);
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm',
};

function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = path.normalize(path.join(root, urlPath));
      if (!file.startsWith(path.resolve(root))) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

// 再現可能な乱数(シード付き)。バグ報告に seed を載せて再現できるようにする。
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; };
}

const VIEWPORTS = [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1920x1080', width: 1920, height: 1080 },
];

async function testGame(browser, dir) {
  const root = path.resolve(dir);
  const name = path.basename(root);
  const outDir = path.resolve(opt.out, name);
  fs.mkdirSync(outDir, { recursive: true });
  const server = await serve(root);
  const url = `http://127.0.0.1:${server.address().port}/index.html`;

  const issues = [];
  const addIssue = (severity, type, detail, repro) => {
    const key = `${type}|${detail}`;
    const found = issues.find((i) => i.key === key);
    if (found) { found.count++; return; }
    issues.push({ key, severity, type, detail, repro: repro || null, count: 1 });
  };

  const context = await browser.newContext({ viewport: VIEWPORTS[0], locale: opt.locale });
  // window.QA を持たない作品は、ゲームのコードを変えずにアダプタで後付けする
  // (--adapter 指定、または tools/qa/adapters/<フォルダ名>.js があれば自動で読み込む)
  const here = path.dirname(new URL(import.meta.url).pathname);
  const adapter = opt.adapter || [path.join(here, 'adapters', `${name}.js`)].find((f) => fs.existsSync(f));
  if (adapter) await context.addInitScript({ path: adapter });
  const page = await context.newPage();
  let currentRepro = 'ページ読込時';
  page.on('pageerror', (e) => addIssue('critical', 'JS例外', String(e.message || e).slice(0, 300), currentRepro));
  page.on('console', (m) => { if (m.type() === 'error') addIssue('major', 'コンソールエラー', m.text().slice(0, 300), currentRepro); });
  page.on('requestfailed', (r) => addIssue('major', '読込失敗', r.url().replace(url.replace('index.html', ''), ''), currentRepro));
  page.on('response', (r) => { if (r.status() >= 400) addIssue('major', `読込失敗(HTTP ${r.status()})`, r.url().replace(url.replace('index.html', ''), ''), currentRepro); });
  page.on('dialog', (d) => { addIssue('minor', 'ブラウザのダイアログ', d.message().slice(0, 120), currentRepro); d.dismiss(); });

  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await page.screenshot({ path: path.join(outDir, 'title.png') });

  const hasQA = await page.waitForFunction(() => !!window.QA, null, { timeout: 5000 }).then(() => true, () => false);
  const meta = hasQA ? await page.evaluate(() => window.QA.meta || {}) : {};
  if (!hasQA) addIssue('major', 'テスト用フックなし', 'window.QA が無いため、エンディング到達を確認できません（ランダム操作のみ実施）');
  const declaredEndings = Array.isArray(meta.endings) ? meta.endings : [];

  // 1手ずつ進めるヘルパー。ゲーム内の例外も拾う。
  const step = (action) => page.evaluate(async (a) => {
    try { await window.QA.act(a); return { ok: true }; } catch (e) { return { ok: false, err: String(e && e.message || e) }; }
  }, action).catch((e) => ({ ok: false, err: String(e.message || e) }));
  // フック呼び出しは全て例外を捕まえ、ゲーム側の不具合として記録する(ハーネスは止めない)
  class HookError extends Error {}
  const hook = async (fn, arg) => {
    const r = await page.evaluate(async ([f, a]) => {
      try { return { ok: true, v: await window.QA[f](a) }; } catch (e) { return { ok: false, err: String(e && e.message || e) }; }
    }, [fn, arg]).catch((e) => ({ ok: false, err: String(e.message || e) }));
    if (!r.ok) { addIssue('critical', `QA.${fn}() で例外`, r.err.slice(0, 300), currentRepro); throw new HookError(r.err); }
    return r.v;
  };
  // ending が表示名の作品は endingId(内部ID)を優先して meta.endings と照合する
  const getState = async () => { const st = await hook('state'); if (st && st.endingId != null) st.ending = st.endingId; return st; };
  const getActions = () => hook('actions');
  const hardReload = async () => {
    await page.evaluate(() => { try { localStorage.clear(); } catch {} }).catch(() => {});
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.QA, null, { timeout: 5000 });
  };
  const resetGame = async (seed) => {
    const canReset = await page.evaluate(() => typeof window.QA?.reset === 'function').catch(() => false);
    if (canReset) {
      try { await hook('reset', seed); const st = await getState(); if (!st.ended && (st.progress ?? 0) === 0) return; } catch {}
    }
    await hardReload();
  };

  // 複数ステージ制の作品では、途中ステージのクリアはエンディングではない(次へ進む)
  const isFinal = (st) => st.ended && !(st.cleared && typeof st.levels === 'number' && typeof st.level === 'number' && st.level + 1 < st.levels);
  // 演出中は手が無い/solveがnullのことがあるので、最大3秒待って取り直す
  const waitFor = async (fn) => {
    for (let k = 0; k < 30; k++) { const v = await fn(); if (v != null && !(Array.isArray(v) && !v.length)) return v; await page.waitForTimeout(100); }
    return fn();
  };
  const reportGameErrors = (st) => {
    if (Array.isArray(st.errors)) for (const e of st.errors) addIssue('critical', 'ゲーム内で記録されたエラー', String(e).slice(0, 300), currentRepro);
  };

  // 1プレイ(エピソード)を実行。policy: 'solve' = 攻略ルート / 'random' = ランダム
  async function playEpisode(policy, seed) {
    try { return await playEpisodeInner(policy, seed); }
    catch (e) { if (e instanceof HookError) return { ended: false, crashed: true, steps: 0, log: [] }; throw e; }
  }
  async function playEpisodeInner(policy, seed) {
    const r = rng(seed);
    const log = [];
    let s = await getState();
    let lastProgress = s.progress ?? 0;
    let stagnant = 0;
    // 攻略ルートは作業系(清掃など)で手数が多いので上限を10倍にする
    const cap = (meta.maxSteps || opt.maxSteps) * (policy === 'solve' ? 10 : 1);
    for (let i = 0; i < cap; i++) {
      if (isFinal(s)) {
        reportGameErrors(s);
        if (!s.ending) addIssue('major', '終了状態だがエンディング名が無い', `scene=${s.scene}`, `${policy} seed=${seed}`);
        // 失敗(ゲームオーバー)は宣言対象外
        else if (declaredEndings.length && !declaredEndings.includes(s.ending) && s.cleared !== false) addIssue('major', '未宣言のエンディング', s.ending, `${policy} seed=${seed}`);
        return { ended: true, ending: s.ending, steps: i, log };
      }
      const acts = await waitFor(getActions);
      if (!acts || !acts.length) { s = await getState(); if (isFinal(s)) { i--; continue; } } // 待つ間に終了画面へ移った
      if (!acts || !acts.length) {
        addIssue('critical', 'ソフトロック(操作できる手が無い)', `scene=${s.scene}`, `${policy} seed=${seed} 手順=${JSON.stringify(log.slice(-15))}`);
        return { ended: false, stuck: true, steps: i, log };
      }
      let a;
      if (policy === 'solve') {
        a = await hook('solve');
        // 演出中(クリア直後など)は null。状態が終了に変わるか次の手が出るまで最大3秒待つ
        for (let k = 0; a == null && k < 30; k++) {
          await page.waitForTimeout(100);
          s = await getState();
          if (isFinal(s)) break;
          a = await hook('solve');
        }
        if (a == null && isFinal(s)) { i--; continue; }
      }
      else if (s.ended) {
        // 途中ステージの結果画面: 先へ進む手を優先し、深い所までバグを探す
        const fwd = acts.filter((x) => /next|continue|次/i.test(JSON.stringify(x)));
        a = fwd.length && r() < 0.85 ? fwd[0] : acts[Math.floor(r() * acts.length)];
      } else a = acts[Math.floor(r() * acts.length)];
      if (policy === 'solve' && (a === undefined || a === null)) {
        addIssue('major', '攻略ルートが途中で途切れた', `scene=${s.scene}`, `solve 手順=${JSON.stringify(log.slice(-15))}`);
        return { ended: false, steps: i, log };
      }
      log.push(a);
      currentRepro = `${policy} seed=${seed} ${i + 1}手目 scene=${s.scene} 操作=${JSON.stringify(a)}`;
      const res = await step(a);
      if (!res.ok) { addIssue('critical', '操作中の例外', res.err.slice(0, 300), `${currentRepro} 直前の手順=${JSON.stringify(log.slice(-15))}`); return { ended: false, crashed: true, steps: i + 1, log }; }
      s = await getState();
      if (typeof s.progress === 'number') {
        if (s.progress > lastProgress) { lastProgress = s.progress; stagnant = 0; } else stagnant++;
      }
    }
    addIssue(policy === 'solve' ? 'critical' : 'minor', '手数上限までにエンディングへ到達せず', `${cap}手 scene=${s.scene}`, `${policy} seed=${seed}`);
    return { ended: false, steps: cap, log, stagnant };
  }

  const result = {
    game: name, title: meta.title || name, genre: meta.genre || '未設定', testedAt: new Date().toISOString(),
    hasQA, loadMs, golden: null, endingsDeclared: declaredEndings, endingsReached: {}, runs: 0,
    avgStepsToEnd: null, saveLoad: 'not_tested', fps: null, layout: [], monkey: null,
  };

  if (hasQA) {
    // A) 攻略ルートでエンディングまで通す
    const hasSolve = await page.evaluate(() => typeof window.QA.solve === 'function');
    if (hasSolve) {
      await resetGame(1);
      const t = Date.now();
      const g = await playEpisode('solve', 1);
      result.golden = { ended: g.ended, ending: g.ending || null, steps: g.steps, ms: Date.now() - t };
      if (g.ended && g.ending === 'fail') addIssue('critical', '攻略ルートが失敗で終わる', 'QA.solve() に従っても最後のステージをクリアできない', 'solve');
      if (g.ended) await page.waitForTimeout(400), await page.screenshot({ path: path.join(outDir, 'ending-golden.png') });

      // B) セーブ/ロード: 途中で再読込して状態が保持されるか
      if (meta.save && g.ended && g.steps > 2) {
        await resetGame(2);
        const half = Math.floor(g.steps / 2);
        for (let i = 0; i < half; i++) { const a = await hook('solve').catch(() => null); if (a == null) break; await step(a); }
        const before = await getState().catch(() => ({}));
        await page.reload({ waitUntil: 'load' });
        await page.waitForFunction(() => !!window.QA, null, { timeout: 5000 });
        if (await page.evaluate(() => typeof window.QA.continue === 'function')) await page.evaluate(() => window.QA.continue());
        const after = await getState().catch(() => ({}));
        const same = before.scene === after.scene && (before.progress ?? 0) === (after.progress ?? 0);
        result.saveLoad = same ? 'ok' : 'ng';
        if (!same) addIssue('critical', 'セーブ/ロードで進行が失われる', `前=${JSON.stringify(before)} 後=${JSON.stringify(after)}`, `solve ${half}手目で再読込`);
      }
    } else {
      addIssue('minor', '攻略ルート(QA.solve)なし', 'ランダムプレイのみでエンディング到達を判定します');
    }

    // C) ランダムプレイで全エンディング探索・バグ探し
    const stepsToEnd = [];
    for (let k = 0; k < opt.runs; k++) {
      const seed = 1000 + k;
      await resetGame(seed);
      const ep = await playEpisode('random', seed);
      result.runs++;
      if (ep.ended) {
        stepsToEnd.push(ep.steps);
        if (!result.endingsReached[ep.ending]) {
          result.endingsReached[ep.ending] = { count: 0, firstSeed: seed };
          await page.waitForTimeout(400); // 演出の完了を待ってから撮影
          await page.screenshot({ path: path.join(outDir, `ending-${String(ep.ending).replace(/[^\w-]/g, '_')}.png`) });
        }
        result.endingsReached[ep.ending].count++;
      }
    }
    if (result.golden?.ending && !result.endingsReached[result.golden.ending]) {
      result.endingsReached[result.golden.ending] = { count: 0, firstSeed: 'solve' };
    }
    result.avgStepsToEnd = stepsToEnd.length ? Math.round(stepsToEnd.reduce((a, b) => a + b, 0) / stepsToEnd.length) : null;
    for (const e of declaredEndings) {
      if (!result.endingsReached[e]) addIssue('minor', '到達できなかったエンディング', `${e}（ランダム${opt.runs}回で未到達。到達不能の可能性）`);
    }
  }

  // D) フレームレート(1.5秒計測)
  await resetGame(3).catch(() => {});
  result.fps = await page.evaluate(() => new Promise((res) => {
    let n = 0; const t = performance.now();
    const f = () => { n++; if (performance.now() - t < 1500) requestAnimationFrame(f); else res(Math.round(n / ((performance.now() - t) / 1000))); };
    requestAnimationFrame(f);
  }));

  // E) 解像度別の表示崩れ(横スクロール・はみ出し)
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(150);
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      let overflow = 0;
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || r.width === 0) continue;
        if (r.right > innerWidth + 1 || r.left < -1) overflow++;
      }
      return { hScroll: de.scrollWidth > innerWidth + 1, vScroll: de.scrollHeight > innerHeight + 1, overflow };
    });
    result.layout.push({ viewport: vp.name, ...m });
    if (m.hScroll || m.overflow) addIssue('major', '表示崩れ', `${vp.name}: 横スクロール=${m.hScroll} はみ出し要素=${m.overflow}`);
    await page.screenshot({ path: path.join(outDir, `layout-${vp.name}.png`) });
  }
  await page.setViewportSize(VIEWPORTS[0]);

  // F) モンキーテスト(ランダムなクリック・キー入力で落ちないか)
  {
    await resetGame(4).catch(() => {});
    const r = rng(4242);
    const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Space', 'Escape', 'z', 'x', 'w', 'a', 's', 'd'];
    const before = issues.filter((i) => i.severity === 'critical').length;
    for (let i = 0; i < 300; i++) {
      currentRepro = `モンキーテスト seed=4242 ${i + 1}手目`;
      if (r() < 0.6) await page.mouse.click(Math.floor(r() * 1280), Math.floor(r() * 720)).catch(() => {});
      else await page.keyboard.press(keys[Math.floor(r() * keys.length)]).catch(() => {});
      if (i % 50 === 0) await page.waitForTimeout(30);
    }
    result.monkey = { inputs: 300, newCritical: issues.filter((i) => i.severity === 'critical').length - before };
    await page.screenshot({ path: path.join(outDir, 'after-monkey.png') });
  }

  await context.close();
  server.close();

  // 自動採点(100点満点)。主観評価(面白さ・演出)はAI評価担当がスクショとレポートを見て別途付ける。
  const crit = issues.filter((i) => i.severity === 'critical').length;
  const major = issues.filter((i) => i.severity === 'major').length;
  const minor = issues.filter((i) => i.severity === 'minor').length;
  const reachedCount = Object.keys(result.endingsReached).length;
  const score = {
    completion: !hasQA ? 0 : (result.golden?.ended || reachedCount > 0) ? 30 : 0,
    endings: !hasQA ? 0 : declaredEndings.length ? Math.round(20 * Math.min(1, declaredEndings.filter((e) => result.endingsReached[e]).length / declaredEndings.length)) : (reachedCount ? 10 : 0),
    stability: Math.max(0, 25 - crit * 15 - major * 5 - minor * 1),
    performance: result.fps >= 55 ? 10 : result.fps >= 30 ? 6 : 2,
    layout: result.layout.every((l) => !l.hScroll && !l.overflow) ? 15 : 5,
  };
  score.total = Object.values(score).reduce((a, b) => a + b, 0);
  const verdict = crit > 0 ? '不合格（重大バグあり）' : score.total >= 85 ? '合格（出品候補）' : score.total >= 70 ? '条件付き合格（要修正）' : '不合格';
  Object.assign(result, { issues: issues.map(({ key, ...i }) => i), score, verdict });

  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(result, null, 2));
  fs.writeFileSync(path.join(outDir, 'report.md'), toMarkdown(result));
  return result;
}

function toMarkdown(r) {
  const sev = { critical: '重大', major: '中', minor: '軽微' };
  const L = [];
  L.push(`# テストプレイ報告: ${r.title}`, '');
  L.push(`- ジャンル: ${r.genre}`, `- 実施: ${r.testedAt}`, `- 判定: **${r.verdict}**（自動採点 ${r.score.total}/100）`);
  L.push(`- 内訳: 完走 ${r.score.completion}/30・エンディング網羅 ${r.score.endings}/20・安定性 ${r.score.stability}/25・動作の軽さ ${r.score.performance}/10・表示 ${r.score.layout}/15`, '');
  L.push('## エンディングまでの動作確認');
  if (!r.hasQA) L.push('- テスト用フック(window.QA)が無いため未確認');
  else {
    L.push(r.golden ? `- 攻略ルート: ${r.golden.ended ? `到達（${r.golden.ending}、${r.golden.steps}手）` : '**未到達**'}` : '- 攻略ルート: なし');
    L.push(`- 到達したエンディング(攻略ルート+ランダム${r.runs}回): 宣言 ${r.endingsDeclared.length}種中 ${r.endingsDeclared.filter((e) => r.endingsReached[e]).length}種（fail はゲームオーバー）`);
    for (const [e, v] of Object.entries(r.endingsReached)) L.push(`  - ${e}: ${v.count}回（最初の再現 seed=${v.firstSeed}）`);
    L.push(`- セーブ/ロード: ${{ ok: '正常', ng: '**異常**', not_tested: '対象外' }[r.saveLoad]}`);
  }
  L.push(`- 読込時間: ${r.loadMs}ms・フレームレート: ${r.fps}fps・ランダム入力${r.monkey.inputs}回で新たな重大バグ ${r.monkey.newCritical}件`, '');
  L.push('## 見つかった問題');
  if (!r.issues.length) L.push('- なし');
  for (const i of r.issues) L.push(`- [${sev[i.severity]}] ${i.type}: ${i.detail}${i.count > 1 ? `（${i.count}回）` : ''}${i.repro ? `\n  - 再現: ${i.repro}` : ''}`);
  L.push('', '## 表示確認');
  for (const l of r.layout) L.push(`- ${l.viewport}: 横スクロール ${l.hScroll ? 'あり' : 'なし'}・はみ出し ${l.overflow}件`);
  L.push('', 'スクリーンショット: title.png / ending-*.png / layout-*.png / after-monkey.png');
  return L.join('\n') + '\n';
}

const browser = await chromium.launch();
let hasCritical = false;
const summary = [];
for (const t of opt.targets) {
  const r = await testGame(browser, t);
  summary.push(r);
  if (r.issues.some((i) => i.severity === 'critical')) hasCritical = true;
  console.log(`${r.title}: ${r.verdict} ${r.score.total}/100 エンディング ${r.endingsDeclared.length ? r.endingsDeclared.filter((e) => r.endingsReached[e]).length : Object.keys(r.endingsReached).length}/${r.endingsDeclared.length} 問題 ${r.issues.length}件 → ${path.join(opt.out, r.game, 'report.md')}`);
}
await browser.close();
fs.mkdirSync(opt.out, { recursive: true });
fs.writeFileSync(path.join(opt.out, 'summary.json'), JSON.stringify(summary.map((r) => ({ game: r.game, title: r.title, genre: r.genre, verdict: r.verdict, score: r.score.total, issues: r.issues.length })), null, 2));
process.exit(hasCritical ? 1 : 0);
