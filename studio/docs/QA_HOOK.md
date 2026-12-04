# QAフック仕様（window.QA）

全ゲームはエンジンが `window.QA` を公開します。自動テストやAI社員のテストプレイはこれだけを使えば、ジャンルを問わず操作できます。

| 関数 | 戻り値 |
|---|---|
| `QA.state()` | `{ game, genre, scene:'title'|'levels'|'play'|'result', level, levels, ended, cleared, ending, endingId, progress:0..1, errors[] }` |
| `QA.actions()` | 今実行できる操作の配列（下表） |
| `QA.act(action)` | 1手実行。無効な操作は `false` |
| `QA.meta` | `{ title, genre, levels, endings:[エンディングID], maxSteps }`（ストーリー以外の endings は `['clear']`） |
| `QA.reset()` | 進行状況を消してタイトルへ戻る（言語・音量・画面設定は保持、再読込不要） |
| `QA.solve()` | 現在のステージを最短でクリアする「次の1手」。クリア演出中は `null`（少し待って再取得） |

- `ending` はクリア時：ストーリーはエンディング名、その他は `'clear'`。失敗時は `'fail'`
- タイトル/ステージ選択画面：`{type:'play', level}`、結果画面：`{type:'retry'|'next'|'menu'}`

| ジャンル | プレイ中の操作 |
|---|---|
| puzzle | `{type:'press', i}`（マス番号） |
| escape | `{type:'click', view, obj, item?}` / `{type:'nav', to}` / 暗証番号入力中は `{type:'code', length}` → `value` を付けて実行 |
| spotdiff | `{type:'click', x, y}`（480×360の論理座標） |
| story | `{type:'advance'}` / `{type:'choose', index}` |
| task | `{type:'scrub', tool, x, y}`（640×400の論理座標） |

`actions()` は乱打テスト用に候補を返します（間違い探し・清掃は格子状の候補で、正解位置そのものは含みません）。
