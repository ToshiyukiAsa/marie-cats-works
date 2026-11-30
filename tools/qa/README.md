# AI社員テストプレイ・ハーネス

実ブラウザ(Chromium)でゲームを動かし、次を自動で確認して採点付きレポートを出します。

| 確認内容 | 方法 |
|---|---|
| エンディングまで到達できるか | `QA.solve()` の攻略ルートで最後まで進める |
| 全エンディングに到達できるか | シード付きランダムプレイを複数回(既定30回) |
| バグ | JS例外・コンソールエラー・読込失敗・ソフトロック(押せる手が無い)・手数上限超過・未宣言エンディング |
| セーブ/ロード | 途中で再読込し、場面と進行度が保たれるか(`meta.save: true` の作品) |
| 表示崩れ | 1280x720 / 1366x768 / 1920x1080 で横スクロール・はみ出し |
| 動作の軽さ | 読込時間とフレームレート |
| 乱暴な操作への耐性 | ランダムなクリック・キー入力300回 |

面白さ・見た目の評価は自動では付けません。スクリーンショットを見て AI社員の qa-playtester / game-critic が行います(.claude/agents/)。

## 使い方
```
npm i -D playwright@1.63.0 && npx playwright install chromium   # 初回のみ
node tools/qa/playtest.mjs games/<作品>     # 1作品（英語UIは --locale en-US）
node tools/qa/playtest.mjs --all games      # games/ 以下の全作品
node tools/qa/selftest.mjs                  # ハーネス自体の自己テスト
```
結果は `qa-reports/<作品>/report.md`(とスクリーンショット)。重大バグがあると終了コード1。

## ゲーム側の契約: window.QA
```js
window.QA = {
  meta: { title, genre, endings: ['good','bad'], save: true, maxSteps: 2000 },
  state()   // → { scene, ended: boolean, ending: string|null, endingId?: string, progress: 0..1, level?, levels?, cleared?, errors?: [] }
  actions() // → 今選べる操作の配列(文字列など、JSONにできる値)。終了時は []
  act(a)    // 操作を1つ実行(Promise可)
  solve()   // 任意: 攻略ルートの次の1手。無いとランダムプレイのみ
  reset(seed) // 新しいゲームを始める(セーブも消す)
  continue()  // 任意: 再読込後に「続きから」を押す処理
};
```
アクション系(リアルタイム)の作品は、`actions()` を「左へ0.2秒」「ジャンプ」のような離散操作にし、`act()` でその分だけ時間を進める形にします。

`fixtures/lighthouse` は正常な見本、`fixtures/buggy` は例外・ソフトロック・表示崩れをわざと入れた版で、自己テストが検出を確認します。

## フックが無い作品: アダプタ
ゲームのコードを変えずに `tools/qa/adapters/<作品フォルダ名>.js` で window.QA を後付けできます(自動で読み込み。`--adapter <ファイル>` でも指定可)。
現在のアダプタ: `yoruban.js`(夜番。デバッグ口 window.__yoruban を使用)、`escape-01.js`(マリーと時計職人の家。画面の要素をクリック)。
新作は最初から window.QA を実装し、アダプタは既存作品の救済用にとどめます。
