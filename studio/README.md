# Marie Cats Works Game Studio

PC向けHTML5ゲームを、ジャンルを問わず同じ手順で作り・検証し・出品するための制作基盤です。
外部ライブラリ・画像・音声ファイルを使わず（絵はSVG/Canvas、音はWebAudioで生成）、ライセンス確認が不要な構成にしています。

## 構成

| 場所 | 役割 |
|---|---|
| `engine/` | 共通エンジン。タイトル・ステージ選択・設定（音量/日英/ライト・ダーク）・一時停止・クリア/失敗画面・セーブ・効果音・全画面・キー操作・QAフック |
| `genres/` | ジャンル部品。`puzzle`（スライド/ライト消し）、`escape`（脱出）、`spotdiff`（間違い探し）、`story`（ノベル/ホラー）、`task`（清掃などの作業系） |
| `games/<id>/` | 作品ごとの中身。`content.js`（データだけ書く）、`game.json`（ストア情報）、`notes/`（企画・振り返り。出品物には含めない） |
| `tools/` | `new-game`（雛形作成）、`build`（出品用ZIP）、`test`（自動プレイテスト）、`catalog` |
| `docs/` | 制作手順書・QAフック仕様・テンプレート |

## よく使うコマンド（リポジトリ直下で実行）

```bash
node studio/tools/new-game.mjs my-game escape "タイトル" "Title"   # 新作の雛形
node studio/tools/build.mjs            # 全作品をビルド → studio/dist/<id>-<ver>-web.zip
node studio/tools/test.mjs             # 全作品を自動プレイ（全ステージクリア・保存・言語切替・乱打・画面サイズ・エラー）
```

`dist/` はビルド結果なのでGitに入れません。スクリーンショットは `dist/screenshots/` に出力され、ストアページの素材に使えます。

## 新しいジャンルを足すとき

`genres/<name>.js` に `MCW.genres.<name> = { start(ctx) { ... return { mount, hint, key, pause, relang, destroy, qa } } }` を実装し、
`tools/lib.mjs` の `GENRES` に追加します。`qa` を実装すれば自動テストがそのまま使えます（仕様は `docs/QA_HOOK.md`）。

## 見本ゲーム（すべて自動テスト合格済み）

- `nyan-tiles` パズル 8ステージ / `locked-atelier` 脱出 / `cat-cafe-diff` 間違い探し 6ステージ / `last-train` 短編ホラー エンディング4種 / `tidy-paws` 清掃 4ステージ

見本は「仕組みが全ジャンルで動く」ことを示すもので、そのまま販売できる完成度ではありません。販売作品は手順書に沿って企画から作ります。
