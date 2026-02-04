# API仕様書

| 項目 | 内容 |
|------|------|
| システム名 | Eisenhower Matrix TODO |
| バージョン | 1.0.0 |
| 作成日 | 2026-02-04 |

---

## 1. 共通仕様

### 1.1 ベースURL

```
http://localhost:3000/api
```

### 1.2 リクエストヘッダ

| ヘッダ | 値 | 対象メソッド |
|--------|-----|------------|
| Content-Type | `application/json` | POST, PUT, PATCH |

### 1.3 成功レスポンス形式

```json
{
  "success": true,
  "data": { ... },
  "count": 10
}
```

- `data`: 単一オブジェクトまたは配列
- `count`: 一覧取得時のみ（件数）

### 1.4 エラーレスポンス形式

```json
{
  "success": false,
  "error": "エラーメッセージ",
  "code": "ERROR_CODE",
  "details": [
    { "field": "title", "message": "タイトルは必須です" }
  ]
}
```

### 1.5 エラーコード一覧

| コード | HTTP Status | 説明 |
|--------|-------------|------|
| `VALIDATION_ERROR` | 400 | 入力値バリデーションエラー |
| `TASK_NOT_FOUND` | 404 | 指定IDのタスクが存在しない |
| `CONFLICT` | 409 | ドキュメントの競合（楽観的排他制御） |
| `INTERNAL_ERROR` | 500 | サーバー内部エラー |
| `DB_CONNECTION_ERROR` | 503 | Cloudant接続エラー |

---

## 2. エンドポイント一覧

| メソッド | パス | 説明 |
|---------|------|------|
| GET | `/api/tasks` | 全タスク取得 |
| GET | `/api/tasks/:id` | タスク単体取得 |
| POST | `/api/tasks` | タスク新規作成 |
| PUT | `/api/tasks/:id` | タスク全体更新 |
| PATCH | `/api/tasks/:id/quadrant` | 象限移動 |
| PATCH | `/api/tasks/:id/complete` | 完了トグル |
| DELETE | `/api/tasks/:id` | タスク削除 |
| GET | `/api/health` | ヘルスチェック |

---

## 3. エンドポイント詳細

### 3.1 GET /api/tasks — 全タスク取得

タスクを一覧取得する。クエリパラメータでフィルタリング可能。

**クエリパラメータ:**

| パラメータ | 型 | 必須 | 説明 |
|-----------|------|------|------|
| `quadrant` | number (1-4) | いいえ | 象限でフィルタ |
| `completed` | string ("true"/"false") | いいえ | 完了状態でフィルタ |

**レスポンス: 200 OK**

```json
{
  "success": true,
  "data": [
    {
      "_id": "task_a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "_rev": "1-abc123",
      "type": "task",
      "title": "四半期レポート作成",
      "description": "Q4の数値をまとめる",
      "isImportant": true,
      "isUrgent": true,
      "quadrant": 1,
      "completed": false,
      "displayOrder": 1738636200000,
      "createdAt": "2026-02-04T05:30:00.000Z",
      "updatedAt": "2026-02-04T05:30:00.000Z"
    }
  ],
  "count": 1
}
```

**使用例:**

```bash
# 全タスク取得
curl http://localhost:3000/api/tasks

# 第1象限のタスクのみ
curl "http://localhost:3000/api/tasks?quadrant=1"

# 未完了タスクのみ
curl "http://localhost:3000/api/tasks?completed=false"
```

---

### 3.2 GET /api/tasks/:id — タスク単体取得

**パスパラメータ:**

| パラメータ | 型 | 説明 |
|-----------|------|------|
| `id` | string | タスクの `_id` |

**レスポンス: 200 OK**

```json
{
  "success": true,
  "data": {
    "_id": "task_a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "_rev": "1-abc123",
    "type": "task",
    "title": "四半期レポート作成",
    "description": "Q4の数値をまとめる",
    "isImportant": true,
    "isUrgent": true,
    "quadrant": 1,
    "completed": false,
    "displayOrder": 1738636200000,
    "createdAt": "2026-02-04T05:30:00.000Z",
    "updatedAt": "2026-02-04T05:30:00.000Z"
  }
}
```

**レスポンス: 404 Not Found**

```json
{
  "success": false,
  "error": "タスクが見つかりません",
  "code": "TASK_NOT_FOUND",
  "details": []
}
```

---

### 3.3 POST /api/tasks — タスク新規作成

**リクエストボディ:**

| フィールド | 型 | 必須 | 制約 | 説明 |
|-----------|------|------|------|------|
| `title` | string | はい | 1〜200文字 | タスクタイトル |
| `description` | string | いいえ | 最大2000文字 | タスクの説明 |
| `isImportant` | boolean | はい | - | 重要フラグ |
| `isUrgent` | boolean | はい | - | 緊急フラグ |

**リクエスト例:**

```json
{
  "title": "四半期レポート作成",
  "description": "Q4の数値をまとめてプレゼン資料を作成",
  "isImportant": true,
  "isUrgent": false
}
```

**レスポンス: 201 Created**

```json
{
  "success": true,
  "data": {
    "_id": "task_a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "_rev": "1-abc123",
    "type": "task",
    "title": "四半期レポート作成",
    "description": "Q4の数値をまとめてプレゼン資料を作成",
    "isImportant": true,
    "isUrgent": false,
    "quadrant": 2,
    "completed": false,
    "displayOrder": 1738636200000,
    "createdAt": "2026-02-04T05:30:00.000Z",
    "updatedAt": "2026-02-04T05:30:00.000Z"
  }
}
```

**レスポンス: 400 Bad Request**

```json
{
  "success": false,
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": [
    { "field": "title", "message": "タイトルは必須です" }
  ]
}
```

**サーバー側の自動設定:**
- `_id`: `task_` + UUID v4 で自動生成
- `quadrant`: `isImportant` / `isUrgent` から計算
- `completed`: `false`
- `displayOrder`: `Date.now()`
- `createdAt` / `updatedAt`: 現在時刻（ISO 8601）

---

### 3.4 PUT /api/tasks/:id — タスク全体更新

**リクエストボディ:**

| フィールド | 型 | 必須 | 説明 |
|-----------|------|------|------|
| `_rev` | string | はい | 現在のリビジョン（楽観的排他制御） |
| `title` | string | はい | タスクタイトル（1〜200文字） |
| `description` | string | いいえ | タスクの説明（最大2000文字） |
| `isImportant` | boolean | はい | 重要フラグ |
| `isUrgent` | boolean | はい | 緊急フラグ |

**リクエスト例:**

```json
{
  "_rev": "1-abc123",
  "title": "四半期レポート作成（更新）",
  "description": "Q4の数値を更新してプレゼン資料を修正",
  "isImportant": true,
  "isUrgent": true
}
```

**レスポンス: 200 OK** — 更新後のタスクドキュメント全体

**レスポンス: 409 Conflict**

```json
{
  "success": false,
  "error": "ドキュメント更新の競合が発生しました。最新のデータを取得してから再試行してください。",
  "code": "CONFLICT",
  "details": []
}
```

---

### 3.5 PATCH /api/tasks/:id/quadrant — 象限移動

ドラッグ&ドロップで象限を変更する際に使用する。

**リクエストボディ:**

| フィールド | 型 | 必須 | 説明 |
|-----------|------|------|------|
| `_rev` | string | はい | 現在のリビジョン |
| `isImportant` | boolean | はい | 移動先の重要フラグ |
| `isUrgent` | boolean | はい | 移動先の緊急フラグ |

**リクエスト例:**

```json
{
  "_rev": "1-abc123",
  "isImportant": false,
  "isUrgent": true
}
```

**レスポンス: 200 OK** — 更新後のタスクドキュメント全体（`quadrant` が再計算される）

---

### 3.6 PATCH /api/tasks/:id/complete — 完了トグル

**リクエストボディ:**

| フィールド | 型 | 必須 | 説明 |
|-----------|------|------|------|
| `_rev` | string | はい | 現在のリビジョン |
| `completed` | boolean | はい | 完了状態 |

**リクエスト例:**

```json
{
  "_rev": "1-abc123",
  "completed": true
}
```

**レスポンス: 200 OK** — 更新後のタスクドキュメント全体

---

### 3.7 DELETE /api/tasks/:id — タスク削除

**クエリパラメータ:**

| パラメータ | 型 | 必須 | 説明 |
|-----------|------|------|------|
| `rev` | string | はい | ドキュメントリビジョン |

**レスポンス: 200 OK**

```json
{
  "success": true,
  "message": "タスクを削除しました"
}
```

**使用例:**

```bash
curl -X DELETE "http://localhost:3000/api/tasks/task_abc123?rev=1-abc123"
```

---

### 3.8 GET /api/health — ヘルスチェック

**レスポンス: 200 OK**

```json
{
  "status": "ok",
  "timestamp": "2026-02-04T05:30:00.000Z"
}
```

---

## 4. 楽観的排他制御について

CouchDB/Cloudant は MVCC（Multi-Version Concurrency Control）を採用している。
更新・削除操作には現在のドキュメントリビジョン（`_rev`）を指定する必要がある。

**フロー:**
1. クライアントがタスクを取得 → `_rev` を保持
2. 更新/削除リクエスト時に `_rev` を送信
3. サーバー側でリビジョンが一致すれば操作成功
4. 別のクライアントが先に更新していた場合は 409 Conflict を返却
5. クライアントは最新データを再取得してリトライ
