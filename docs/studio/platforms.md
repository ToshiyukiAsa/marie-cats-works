# 出品先の選定（2026-11-30）

## 結論: 出す順番
| 段階 | 出品先 | 何を出すか | 理由 | 費用 |
|---|---|---|---|---|
| 1 | itch.io | Windows版(ZIP)を有料 $2.99〜4.99 + ブラウザ無料デモ | 登録無料・審査なし・手数料は既定10%(0〜100%で変更可)。HTML5をそのまま出せる | 無料 |
| 1 | Game Jolt | 同上(ブラウザ版中心) | 無料で掲載でき、ホラー系の利用者が多い。販売手数料は「10%未満で開発者が設定可」と「70/30」の二次情報があり食い違う(一次資料未確認) | 無料 |
| 2 | CrazyGames | ブラウザ無料版 | 無料・Basic LaunchはSDK不要(初回DL50MB以下、PEGI12)。収益はSDK広告の分配 | 無料(広告を入れるかは社長判断待ち) |
| 3 | Steam | itch.ioで反応が良かった作品のWindows版 | 最大の市場。デモ+ウィッシュリストで集客 | 1作品$100(調整後売上$1,000で返金) |
| 2 | Microsoft Store | Windows版(PWA可) | 個人の開発者登録が無料(2025-09〜)。Windows版の無料出品先 | 無料 |
| 4 | Epic Games Store | Steam版と同じもの | 1作品あたり年間売上$100万までは手数料0%(Epic公式) | 1作品$100・返金なし(二次情報) |

## itch.io の価格の注意（2026-11-30 公式ドキュメントで確認）
ブラウザで遊べるHTML5版は寄付しか受け付けられない。固定価格で売る作品は「Kind of Game」を「Downloadable」にして、ダウンロード版(ZIP)として販売する。ブラウザ版は無料デモとして別ページか同じページで公開する。出典: https://itch.io/docs/creators/html5

## 選定基準
1. 初期費用ゼロで始められる(itch.io・Game Jolt・CrazyGames・MS Store)
2. HTML5を作り直さずに出せる
3. PC向け(Android向けは作らない方針)
4. 売上実績が出てから有料の出品先(Steam)へ。Steamは$100を回収できる見込みが立ってから

## 段階を上げる目安(当面の社内基準。市場データではなく判断)
- itch.io → Steam: 自動採点85以上・主観評価80以上、かつ itch.io で評価・コメントが付いたもの
- 出品前の必須条件: tools/qa で重大バグ0件、全エンディング到達確認済み

## 社長が行うこと(AI社員は代行しない)
各ストアのアカウント登録、本人確認・税務情報(itch.ioは米国税務インタビュー未提出だと非米国居住者は30%源泉)、価格決定、公開ボタン。

## 出典
- itch.io・CrazyGames・Microsoft Store・Steam: 2026-11-30 の公式ページ確認結果(プロジェクトの出品先調査スレッド)
- Game Jolt: MCV/DEVELOP "Indie community Game Jolt launches dedicated marketplace" https://www.mcvuk.com/development/indie-community-game-jolt-launches-dedicated-marketplace
- Epic: https://store.epicgames.com/en-US/news/epic-games-store-updates-revenue-share-keep-100-of-the-first-1m-per-product-per-year （本文は取得できず、見出しで確認）
