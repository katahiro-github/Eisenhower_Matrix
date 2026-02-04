# API設計書
## 4象限TODOリストアプリケーション

### 1. API概要

#### 1.1 基本情報
- **ベースURL**: `http://localhost:3000`
- **プロトコル**: HTTP/HTTPS
- **データ形式**: JSON
- **文字エンコーディング**: UTF-8

#### 1.2 共通レスポンスヘッダー
```
Content-Type: application/json; charset=utf-8
```

#### 1.3 エラーレスポンス形式
```json
{
  "error": {
    "message": "エラーメッセージ",
    "code": "ERROR_CODE",
    "details": "詳細情報(オプション)"
  }
}
```

### 2. エンドポイント一覧

| メソッド | エンドポイント | 説明 |
|---------|---------------|------|
| GET | `/api/todos` | 全タスク取得 |
| GET | `/api/todos/:id` | 特定タスク取得 |
| POST | `/api/todos` | タスク作成 |
| PUT | `/api/todos/:id` | タスク更新 |
| DELETE | `/api/todos/:id` | タスク削除 |
| GET | `/health` | ヘルスチェック |

### 3. API詳細仕様

---

#### 3.1 全タスク取得

**エンドポイント**: `GET /api/todos`

**説明**: 登録されている全てのTODOタスクを取得する

**リクエストパラメータ**: なし

**クエリパラメータ**:
| パラメータ名 | 型 | 必須 | 説明 | 例 |
|-------------|-----|------|------|-----|
| quadrant | Number | - | 象限でフィルタリング | `?quadrant=1` |
| completed | Boolean | - | 完了状態でフィルタリング | `?completed=true` |

**リクエスト例**:
```http
GET /api/todos HTTP/1.1
Host: localhost:3000
```

**レスポンス例(成功)**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "todo_001",
      "_rev": "1-abc123",
      "type": "todo",
      "title": "緊急バグ修正",
      "description": "本番環境で発生した重大なバグを修正する",
      "quadrant": 1,
      "isCompleted": false,
      "createdAt": "2026-02-04T01:00:00.000Z",
      "updatedAt": "2026-02-04T01:00:00.000Z"
    },
    {
      "_id": "todo_002",
      "_rev": "1-def456",
      "type": "todo",
      "title": "新機能の設計",
      "description": "次期リリースに向けた新機能の設計書を作成する",
      "quadrant": 2,
      "isCompleted": false,
      "createdAt": "2026-02-04T02:00:00.000Z",
      "updatedAt": "2026-02-04T02:00:00.000Z"
    }
  ],
  "count": 2
}
```

**ステータスコード**:
- `200 OK`: 成功
- `500 Internal Server Error`: サーバーエラー

---

#### 3.2 特定タスク取得

**エンドポイント**: `GET /api/todos/:id`

**説明**: 指定されたIDのTODOタスクを取得する

**パスパラメータ**:
| パラメータ名 | 型 | 必須 | 説明 |
|-------------|-----|------|------|
| id | String | ○ | タスクID |

**リクエスト例**:
```http
GET /api/todos/todo_001 HTTP/1.1
Host: localhost:3000
```

**レスポンス例(成功)**:
```json
{
  "success": true,
  "data": {
    "_id": "todo_001",
    "_rev": "1-abc123",
    "type": "todo",
    "title": "緊急バグ修正",
    "description": "本番環境で発生した重大なバグを修正する",
    "quadrant": 1,
    "isCompleted": false,
    "createdAt": "2026-02-04T01:00:00.000Z",
    "updatedAt": "2026-02-04T01:00:00.000Z"
  }
}
```

**レスポンス例(エラー)**:
```json
{
  "error": {
    "message": "タスクが見つかりません",
    "code": "NOT_FOUND"
  }
}
```

**ステータスコード**:
- `200 OK`: 成功
- `404 Not Found`: タスクが存在しない
- `500 Internal Server Error`: サーバーエラー

---

#### 3.3 タスク作成

**エンドポイント**: `POST /api/todos`

**説明**: 新しいTODOタスクを作成する

**リクエストボディ**:
```json
{
  "title": "タスクのタイトル",
  "description": "タスクの詳細説明",
  "quadrant": 1
}
```

**リクエストボディパラメータ**:
| パラメータ名 | 型 | 必須 | 説明 | 制約 |
|-------------|-----|------|------|------|
| title | String | ○ | タスクタイトル | 1-200文字 |
| description | String | - | タスク詳細 | 0-2000文字 |
| quadrant | Number | ○ | 象限番号 | 1, 2, 3, 4のいずれか |

**リクエスト例**:
```http
POST /api/todos HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "title": "緊急バグ修正",
  "description": "本番環境で発生した重大なバグを修正する",
  "quadrant": 1
}
```

**レスポンス例(成功)**:
```json
{
  "success": true,
  "data": {
    "_id": "todo_001",
    "_rev": "1-abc123",
    "type": "todo",
    "title": "緊急バグ修正",
    "description": "本番環境で発生した重大なバグを修正する",
    "quadrant": 1,
    "isCompleted": false,
    "createdAt": "2026-02-04T01:00:00.000Z",
    "updatedAt": "2026-02-04T01:00:00.000Z"
  },
  "message": "タスクを作成しました"
}
```

**レスポンス例(バリデーションエラー)**:
```json
{
  "error": {
    "message": "入力値が不正です",
    "code": "VALIDATION_ERROR",
    "details": {
      "title": "タイトルは必須です",
      "quadrant": "象限は1-4の数値である必要があります"
    }
  }
}
```

**ステータスコード**:
- `201 Created`: 成功
- `400 Bad Request`: バリデーションエラー
- `500 Internal Server Error`: サーバーエラー

---

#### 3.4 タスク更新

**エンドポイント**: `PUT /api/todos/:id`

**説明**: 既存のTODOタスクを更新する

**パスパラメータ**:
| パラメータ名 | 型 | 必須 | 説明 |
|-------------|-----|------|------|
| id | String | ○ | タスクID |

**リクエストボディ**:
```json
{
  "title": "更新後のタイトル",
  "description": "更新後の詳細説明",
  "quadrant": 2,
  "isCompleted": false
}
```

**リクエストボディパラメータ**:
| パラメータ名 | 型 | 必須 | 説明 | 制約 |
|-------------|-----|------|------|------|
| title | String | - | タスクタイトル | 1-200文字 |
| description | String | - | タスク詳細 | 0-2000文字 |
| quadrant | Number | - | 象限番号 | 1, 2, 3, 4のいずれか |
| isCompleted | Boolean | - | 完了フラグ | true/false |

**リクエスト例**:
```http
PUT /api/todos/todo_001 HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "title": "緊急バグ修正(完了)",
  "quadrant": 1,
  "isCompleted": true
}
```

**レスポンス例(成功)**:
```json
{
  "success": true,
  "data": {
    "_id": "todo_001",
    "_rev": "2-xyz789",
    "type": "todo",
    "title": "緊急バグ修正(完了)",
    "description": "本番環境で発生した重大なバグを修正する",
    "quadrant": 1,
    "isCompleted": true,
    "createdAt": "2026-02-04T01:00:00.000Z",
    "updatedAt": "2026-02-04T05:00:00.000Z"
  },
  "message": "タスクを更新しました"
}
```

**レスポンス例(エラー)**:
```json
{
  "error": {
    "message": "タスクが見つかりません",
    "code": "NOT_FOUND"
  }
}
```

**ステータスコード**:
- `200 OK`: 成功
- `400 Bad Request`: バリデーションエラー
- `404 Not Found`: タスクが存在しない
- `409 Conflict`: 更新競合(他のプロセスで更新された)
- `500 Internal Server Error`: サーバーエラー

---

#### 3.5 タスク削除

**エンドポイント**: `DELETE /api/todos/:id`

**説明**: 指定されたIDのTODOタスクを削除する

**パスパラメータ**:
| パラメータ名 | 型 | 必須 | 説明 |
|-------------|-----|------|------|
| id | String | ○ | タスクID |

**リクエスト例**:
```http
DELETE /api/todos/todo_001 HTTP/1.1
Host: localhost:3000
```

**レスポンス例(成功)**:
```json
{
  "success": true,
  "message": "タスクを削除しました"
}
```

**レスポンス例(エラー)**:
```json
{
  "error": {
    "message": "タスクが見つかりません",
    "code": "NOT_FOUND"
  }
}
```

**ステータスコード**:
- `200 OK`: 成功
- `404 Not Found`: タスクが存在しない
- `500 Internal Server Error`: サーバーエラー

---

#### 3.6 ヘルスチェック

**エンドポイント**: `GET /health`

**説明**: APIサーバーとCloudant接続の状態を確認する

**リクエスト例**:
```http
GET /health HTTP/1.1
Host: localhost:3000
```

**レスポンス例(成功)**:
```json
{
  "status": "healthy",
  "timestamp": "2026-02-04T05:00:00.000Z",
  "services": {
    "api": "up",
    "database": "connected"
  }
}
```

**レスポンス例(エラー)**:
```json
{
  "status": "unhealthy",
  "timestamp": "2026-02-04T05:00:00.000Z",
  "services": {
    "api": "up",
    "database": "disconnected"
  },
  "error": "Cloudantへの接続に失敗しました"
}
```

**ステータスコード**:
- `200 OK`: 正常
- `503 Service Unavailable`: サービス異常

---

### 4. エラーコード一覧

| コード | 説明 | HTTPステータス |
|--------|------|---------------|
| VALIDATION_ERROR | 入力値のバリデーションエラー | 400 |
| NOT_FOUND | リソースが見つからない | 404 |
| CONFLICT | 更新競合 | 409 |
| DATABASE_ERROR | データベースエラー | 500 |
| INTERNAL_ERROR | 内部サーバーエラー | 500 |

### 5. バリデーションルール

#### 5.1 タイトル(title)
- 必須項目
- 文字列型
- 最小長: 1文字
- 最大長: 200文字
- 空白のみは不可

#### 5.2 説明(description)
- 任意項目
- 文字列型
- 最大長: 2000文字

#### 5.3 象限(quadrant)
- 必須項目(作成時)
- 数値型
- 許可値: 1, 2, 3, 4

#### 5.4 完了フラグ(isCompleted)
- 任意項目
- 真偽値型
- 許可値: true, false

### 6. レート制限

現バージョンではレート制限は実装していない。
将来的に必要に応じて実装を検討。

### 7. 認証・認可

現バージョンでは認証・認可機能は実装していない。
全てのエンドポイントは認証なしでアクセス可能。

### 8. CORS設定

開発環境では全てのオリジンからのアクセスを許可。
本番環境では適切なオリジン制限を設定すること。

### 9. API使用例

#### 9.1 タスクの作成から削除までの流れ

```javascript
// 1. タスクを作成
const createResponse = await fetch('http://localhost:3000/api/todos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: '新しいタスク',
    description: 'タスクの詳細',
    quadrant: 1
  })
});
const created = await createResponse.json();
const todoId = created.data._id;

// 2. タスクを取得
const getResponse = await fetch(`http://localhost:3000/api/todos/${todoId}`);
const todo = await getResponse.json();

// 3. タスクを更新
const updateResponse = await fetch(`http://localhost:3000/api/todos/${todoId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    quadrant: 2,
    isCompleted: true
  })
});

// 4. タスクを削除
const deleteResponse = await fetch(`http://localhost:3000/api/todos/${todoId}`, {
  method: 'DELETE'
});
```

### 10. 今後の拡張予定

- 認証・認可機能の追加
- ページネーション機能
- ソート機能の拡張
- 検索機能
- バルク操作API
- WebSocket対応(リアルタイム更新)

---

**作成日**: 2026-02-04  
**バージョン**: 1.0  
**作成者**: アプリケーションエンジニア