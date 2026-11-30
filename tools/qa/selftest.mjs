#!/usr/bin/env node
// ハーネス自体の自己テスト: 正常版は合格、バグ混入版は3種のバグを必ず検出すること。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-selftest-'));
try {
  execFileSync(process.execPath, [path.join(here, 'playtest.mjs'), path.join(here, 'fixtures/lighthouse'), path.join(here, 'fixtures/buggy'), '--out', out], { stdio: 'inherit' });
} catch { /* バグ混入版があるので終了コード1が正常 */ }
const ok = JSON.parse(fs.readFileSync(path.join(out, 'lighthouse/report.json')));
const bad = JSON.parse(fs.readFileSync(path.join(out, 'buggy/report.json')));
const types = bad.issues.map((i) => i.type);
const checks = [
  ['正常版: 重大バグ0件', ok.issues.filter((i) => i.severity === 'critical').length === 0],
  ['正常版: 全3エンディング到達', Object.keys(ok.endingsReached).length === 3],
  ['正常版: セーブ/ロード正常', ok.saveLoad === 'ok'],
  ['バグ版: 操作中の例外を検出', types.includes('操作中の例外')],
  ['バグ版: ソフトロックを検出', types.some((t) => t.startsWith('ソフトロック'))],
  ['バグ版: 表示崩れを検出', types.includes('表示崩れ')],
  ['バグ版: 不合格判定', bad.verdict.startsWith('不合格')],
];
for (const [n, p] of checks) console.log(`${p ? '✓' : '✗'} ${n}`);
fs.rmSync(out, { recursive: true, force: true });
process.exit(checks.every((c) => c[1]) ? 0 : 1);
