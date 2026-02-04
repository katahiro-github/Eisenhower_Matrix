# DB設計書

| 項目 | 内容 |
|------|------|
| システム名 | Eisenhower Matrix TODO |
| バージョン | 1.0.0 |
| 作成日 | 2026-02-04 |

---

## 1. データベース概要

| 項目 | 値 |
|------|-----|
| データベースサービス | IBM Cloudant (CouchDB互換 NoSQL) |
| データベース名 | `eisenhower_matrix` |
| ドキュメント形式 | JSON |
| 認証方式 | IAM (API Key) |

---

## 2. ドキュメントスキーマ

### 2.1 タスクドキュメント（type: "task"）

| フィールド | 型 | 必須 | デフォルト | 制約 | 説明 |
|-----------|------|------|-----------|------|------|
| `_id` | string | 自動 | `task_<uuid>` | - | ドキュメントID。`task_` プレフィックス + UUID v4 |
| `_rev` | string | 自動 | - | - | CouchDB リビジョン。Cloudant が自動管理 |
| `type` | string | はい | `"task"` | 固定値 | ドキュメント種別の識別子 |
| `title` | string | はい | - | 1〜200文字 | タスクのタイトル |
| `description` | string | いいえ | `""` | 最大2000文字 | タスクの詳細説明 |
| `isImportant` | boolean | はい | - | - | 重要フラグ |
| `isUrgent` | boolean | はい | - | - | 緊急フラグ |
| `quadrant` | number | はい | 計算値 | 1〜4 | 象限番号（サーバー側で自動計算） |
| `completed` | boolean | はい | `false` | - | 完了フラグ |
| `displayOrder` | number | はい | `Date.now()` | - | 象限内の表示順序 |
| `createdAt` | string | はい | 現在時刻 | ISO 8601 | 作成日時 |
| `updatedAt` | string | はい | 現在時刻 | ISO 8601 | 最終更新日時 |

### 2.2 サンプルドキュメント

```json
{
  "_id": "task_a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "_rev": "1-abc123def456",
  "type": "task",
  "title": "四半期レポート作成",
  "description": "Q4の数値をまとめてプレゼン資料を作成する",
  "isImportant": true,
  "isUrgent": true,
  "quadrant": 1,
  "completed": false,
  "displayOrder": 1738636200000,
  "createdAt": "2026-02-04T05:30:00.000Z",
  "updatedAt": "2026-02-04T05:30:00.000Z"
}
```

---

## 3. 象限マッピング

`isImportant` と `isUrgent` の boolean 値の組み合わせから `quadrant` を算出する。

| quadrant | isImportant | isUrgent | 名称 |
|----------|-------------|----------|------|
| 1 | `true` | `true` | すぐやる（Do First） |
| 2 | `true` | `false` | 計画する（Schedule） |
| 3 | `false` | `true` | 委任する（Delegate） |
| 4 | `false` | `false` | 排除する（Eliminate） |

**計算ロジック（`src/services/taskService.js`）:**

```javascript
function computeQuadrant(isImportant, isUrgent) {
  if (isImportant && isUrgent) return 1;
  if (isImportant && !isUrgent) return 2;
  if (!isImportant && isUrgent) return 3;
  return 4;
}
```

- `isImportant` / `isUrgent` が真のデータソース
- `quadrant` はサーバー側で作成・更新時に常に再計算される
- クライアントが `quadrant` を直接指定することはない

---

## 4. デザインドキュメント

### 4.1 `_design/tasks`

サーバー起動時に `src/db/setup.js` が自動作成/更新する。

| ビュー名 | キー構造 | 用途 |
|----------|---------|------|
| `by_quadrant` | `[quadrant, displayOrder]` | 象限ごとにタスクを表示順で取得 |
| `by_quadrant_completed` | `[quadrant, completed, displayOrder]` | 象限×完了状態でフィルタリング |
| `all_tasks` | `createdAt` | 全タスクを作成日時順で取得 |

**ビュー定義:**

```javascript
// by_quadrant
function(doc) {
  if (doc.type === 'task') {
    emit([doc.quadrant, doc.displayOrder], null);
  }
}

// by_quadrant_completed
function(doc) {
  if (doc.type === 'task') {
    emit([doc.quadrant, doc.completed, doc.displayOrder], null);
  }
}

// all_tasks
function(doc) {
  if (doc.type === 'task') {
    emit(doc.createdAt, null);
  }
}
```

---

## 5. Cloudant Query インデックス

### 5.1 `by-quadrant-status-order`

| 項目 | 値 |
|------|-----|
| デザインドキュメント | `task-index` |
| インデックス名 | `by-quadrant-status-order` |
| タイプ | `json` |
| フィールド | `type`, `quadrant`, `completed`, `displayOrder` |

**定義:**

```json
{
  "index": {
    "fields": ["type", "quadrant", "completed", "displayOrder"]
  },
  "ddoc": "task-index",
  "name": "by-quadrant-status-order",
  "type": "json"
}
```

**主な使用クエリ:**

```javascript
// 全タスクを象限・表示順で取得
{
  "selector": { "type": { "$eq": "task" } },
  "sort": [{ "quadrant": "asc" }, { "displayOrder": "asc" }],
  "limit": 200
}

// 特定象限の未完了タスクを取得
{
  "selector": {
    "type": { "$eq": "task" },
    "quadrant": { "$eq": 1 },
    "completed": { "$eq": false }
  },
  "sort": [{ "quadrant": "asc" }, { "displayOrder": "asc" }]
}
```

---

## 6. DB初期化の冪等性

`src/db/setup.js` はサーバー起動のたびに実行されるため、冪等性を保証する:

| 操作 | 既存の場合 | 処理 |
|------|-----------|------|
| `putDatabase` | 412 (Already Exists) | エラーを無視してスキップ |
| `putDesignDocument` | 既存の `_rev` を取得 | `_rev` を付与して上書き更新 |
| `postIndex` | 409 (Conflict) | エラーを無視してスキップ |

---

## 7. 各象限のサンプルデータ

### 第1象限（重要 × 緊急）
```json
{
  "_id": "task_q1-sample",
  "type": "task",
  "title": "本番障害の対応",
  "description": "顧客影響が出ているためすぐに対応が必要",
  "isImportant": true,
  "isUrgent": true,
  "quadrant": 1,
  "completed": false,
  "displayOrder": 1738636200000,
  "createdAt": "2026-02-04T05:30:00.000Z",
  "updatedAt": "2026-02-04T05:30:00.000Z"
}
```

### 第2象限（重要 × 緊急でない）
```json
{
  "_id": "task_q2-sample",
  "type": "task",
  "title": "年間目標の策定",
  "description": "来期の目標とKPIを整理する",
  "isImportant": true,
  "isUrgent": false,
  "quadrant": 2,
  "completed": false,
  "displayOrder": 1738636300000,
  "createdAt": "2026-02-04T05:31:00.000Z",
  "updatedAt": "2026-02-04T05:31:00.000Z"
}
```

### 第3象限（重要でない × 緊急）
```json
{
  "_id": "task_q3-sample",
  "type": "task",
  "title": "会議の議事録共有",
  "description": "先ほどの定例会議の議事録をチームに共有",
  "isImportant": false,
  "isUrgent": true,
  "quadrant": 3,
  "completed": false,
  "displayOrder": 1738636400000,
  "createdAt": "2026-02-04T05:32:00.000Z",
  "updatedAt": "2026-02-04T05:32:00.000Z"
}
```

### 第4象限（重要でない × 緊急でない）
```json
{
  "_id": "task_q4-sample",
  "type": "task",
  "title": "デスク周りの整理",
  "description": "不要な書類を処分する",
  "isImportant": false,
  "isUrgent": false,
  "quadrant": 4,
  "completed": false,
  "displayOrder": 1738636500000,
  "createdAt": "2026-02-04T05:33:00.000Z",
  "updatedAt": "2026-02-04T05:33:00.000Z"
}
```
