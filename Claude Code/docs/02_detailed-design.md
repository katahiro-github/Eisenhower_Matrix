# 詳細設計書

| 項目 | 内容 |
|------|------|
| システム名 | Eisenhower Matrix TODO |
| バージョン | 1.0.0 |
| 作成日 | 2026-02-04 |

---

## 1. ディレクトリ構成

```
Claude Code/
├── docs/                          # 設計書
├── public/                        # フロントエンド（静的ファイル）
│   ├── index.html                 # メインHTML
│   ├── css/style.css              # スタイルシート
│   └── js/
│       ├── api.js                 # APIクライアント
│       ├── app.js                 # メインアプリケーション
│       ├── dragdrop.js            # ドラッグ&ドロップ
│       └── modal.js               # モーダルダイアログ
├── src/                           # バックエンド
│   ├── server.js                  # エントリポイント
│   ├── app.js                     # Express設定
│   ├── config/index.js            # 設定管理
│   ├── db/
│   │   ├── client.js              # Cloudantクライアント
│   │   └── setup.js               # DB初期化
│   ├── routes/tasks.js            # ルーティング
│   ├── controllers/taskController.js  # コントローラ
│   ├── services/taskService.js    # ビジネスロジック
│   ├── middleware/
│   │   ├── errorHandler.js        # エラーハンドラ
│   │   └── validators.js          # バリデーション
│   └── utils/logger.js            # ログ
├── .env.example                   # 環境変数テンプレート
├── .gitignore
├── package.json
└── README.md
```

---

## 2. モジュール説明

### 2.1 バックエンド

| モジュール | ファイル | 責務 |
|-----------|---------|------|
| エントリポイント | `src/server.js` | サーバー起動。設定バリデーション → DB初期化 → HTTP Listen の順で実行 |
| Expressアプリ | `src/app.js` | ミドルウェア登録、ルートマウント、静的ファイル配信。テスト時に再利用可能 |
| 設定管理 | `src/config/index.js` | 環境変数の読み込みとバリデーション。全モジュールの設定の単一参照元 |
| DBクライアント | `src/db/client.js` | `@ibm-cloud/cloudant` SDK のシングルトンインスタンス |
| DB初期化 | `src/db/setup.js` | DB作成、デザインドキュメント・インデックスの冪等な初期化 |
| ルーティング | `src/routes/tasks.js` | `/api/tasks` 配下のエンドポイント定義。バリデーションミドルウェアを適用 |
| コントローラ | `src/controllers/taskController.js` | HTTPリクエストの受付・レスポンス生成。ビジネスロジックはサービスに委譲 |
| サービス | `src/services/taskService.js` | タスクCRUDのビジネスロジック。Cloudantとの通信を担当 |
| エラーハンドラ | `src/middleware/errorHandler.js` | 全ルートで発生した例外を統一フォーマットでレスポンス |
| バリデーション | `src/middleware/validators.js` | express-validator によるリクエストボディの検証ルール |
| ログ | `src/utils/logger.js` | タイムスタンプ付きログ出力。将来的にWinston等に置換可能 |

### 2.2 フロントエンド

| モジュール | ファイル | 責務 |
|-----------|---------|------|
| HTML | `public/index.html` | ページ構造、4象限レイアウト、モーダルテンプレート |
| CSS | `public/css/style.css` | 全スタイル定義（象限カラー、カード、モーダル、レスポンシブ） |
| APIクライアント | `public/js/api.js` | `fetch` によるREST API通信の一元管理 |
| メインアプリ | `public/js/app.js` | ページ初期化、タスク描画、イベントハンドリング統括 |
| モーダル | `public/js/modal.js` | 作成・編集・削除確認モーダルの表示制御 |
| D&D | `public/js/dragdrop.js` | HTML5 Drag and Drop APIによる象限間移動 |

---

## 3. 処理フロー

### 3.1 ページ読み込み

```
Browser                Express              taskService           Cloudant
  │                      │                      │                    │
  │ GET /                │                      │                    │
  │ ──────────────────►  │                      │                    │
  │ ◄── index.html ──── │                      │                    │
  │                      │                      │                    │
  │ GET /api/tasks       │                      │                    │
  │ ──────────────────►  │ getAllTasks()         │                    │
  │                      │ ────────────────────► │ postFind()         │
  │                      │                      │ ──────────────────► │
  │                      │                      │ ◄── docs[] ─────── │
  │                      │ ◄── tasks[] ──────── │                    │
  │ ◄── JSON response ── │                      │                    │
  │                      │                      │                    │
  │ [4象限にタスクを描画] │                      │                    │
```

### 3.2 タスク作成

```
Browser                Express              taskService           Cloudant
  │                      │                      │                    │
  │ [モーダルでフォーム入力] │                    │                    │
  │                      │                      │                    │
  │ POST /api/tasks      │                      │                    │
  │ {title, isImportant,  │                      │                    │
  │  isUrgent}           │ createTask()          │                    │
  │ ──────────────────►  │ ────────────────────► │                    │
  │                      │  _id = "task_" + uuid │                    │
  │                      │  quadrant = 計算      │ postDocument()     │
  │                      │                      │ ──────────────────► │
  │                      │                      │ ◄── {id, rev} ──── │
  │                      │ ◄── task ──────────── │                    │
  │ ◄── 201 Created ──── │                      │                    │
  │                      │                      │                    │
  │ [対象象限にカード追加] │                      │                    │
```

### 3.3 ドラッグ&ドロップ（象限移動）

```
Browser                Express              taskService           Cloudant
  │                      │                      │                    │
  │ [カードをドラッグ]    │                      │                    │
  │ [別の象限にドロップ]  │                      │                    │
  │                      │                      │                    │
  │ PATCH /api/tasks/:id/quadrant               │                    │
  │ {_rev, isImportant,  │                      │                    │
  │  isUrgent}           │ moveTask()            │                    │
  │ ──────────────────►  │ ────────────────────► │                    │
  │                      │  getTaskById()        │ getDocument()      │
  │                      │                      │ ──────────────────► │
  │                      │                      │ ◄── existing ────── │
  │                      │  quadrant = 再計算   │ putDocument()      │
  │                      │                      │ ──────────────────► │
  │                      │                      │ ◄── {rev} ──────── │
  │                      │ ◄── updated task ──── │                    │
  │ ◄── 200 OK ───────── │                      │                    │
  │                      │                      │                    │
  │ [全象限を再描画]      │                      │                    │
```

### 3.4 タスク削除

```
Browser                Express              taskService           Cloudant
  │                      │                      │                    │
  │ [削除ボタンクリック]  │                      │                    │
  │ [確認ダイアログ]      │                      │                    │
  │ [「削除」をクリック]  │                      │                    │
  │                      │                      │                    │
  │ DELETE /api/tasks/:id?rev=xxx               │                    │
  │ ──────────────────►  │ deleteTask()          │                    │
  │                      │ ────────────────────► │ deleteDocument()   │
  │                      │                      │ ──────────────────► │
  │                      │                      │ ◄── ok ──────────── │
  │                      │ ◄── success ──────── │                    │
  │ ◄── 200 OK ───────── │                      │                    │
  │                      │                      │                    │
  │ [カードをDOMから削除] │                      │                    │
```

---

## 4. エラー処理

### 4.1 エラーレスポンス形式

全APIエラーは以下の統一フォーマットで返却する:

```json
{
  "success": false,
  "error": "エラーメッセージ",
  "code": "ERROR_CODE",
  "details": []
}
```

### 4.2 エラーコード一覧

| コード | HTTP Status | 発生条件 | ユーザーへの対応 |
|--------|-------------|---------|-----------------|
| VALIDATION_ERROR | 400 | 入力値が不正 | details 配列のメッセージに従い修正 |
| TASK_NOT_FOUND | 404 | 指定IDのタスクが存在しない | ページをリロードして最新状態を取得 |
| CONFLICT | 409 | ドキュメントの競合（他者が先に更新） | 最新データを取得してから再試行 |
| INTERNAL_ERROR | 500 | サーバー内部エラー | 管理者に連絡 |
| DB_CONNECTION_ERROR | 503 | Cloudant接続エラー | 時間を置いて再試行 |

### 4.3 フロントエンドのエラーハンドリング方針

- APIエラー発生時はトースト通知でユーザーに通知
- 409（Conflict）エラー時は全タスクを再読み込みして画面を同期
- ネットワークエラー時はエラートーストを表示

---

## 5. バリデーションルール

### 5.1 タスク作成 (POST /api/tasks)

| フィールド | 型 | 必須 | 制約 |
|-----------|------|------|------|
| title | string | はい | 1〜200文字、前後空白トリム |
| description | string | いいえ | 最大2000文字、前後空白トリム |
| isImportant | boolean | はい | true / false |
| isUrgent | boolean | はい | true / false |

### 5.2 タスク更新 (PUT /api/tasks/:id)

上記に加えて:

| フィールド | 型 | 必須 | 制約 |
|-----------|------|------|------|
| _rev | string | はい | CouchDB リビジョン文字列 |

### 5.3 象限移動 (PATCH /api/tasks/:id/quadrant)

| フィールド | 型 | 必須 | 制約 |
|-----------|------|------|------|
| _rev | string | はい | CouchDB リビジョン文字列 |
| isImportant | boolean | はい | true / false |
| isUrgent | boolean | はい | true / false |

### 5.4 完了トグル (PATCH /api/tasks/:id/complete)

| フィールド | 型 | 必須 | 制約 |
|-----------|------|------|------|
| _rev | string | はい | CouchDB リビジョン文字列 |
| completed | boolean | はい | true / false |
