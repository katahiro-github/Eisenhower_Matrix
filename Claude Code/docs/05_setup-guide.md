# 環境構築手順書

| 項目 | 内容 |
|------|------|
| システム名 | Eisenhower Matrix TODO |
| バージョン | 1.0.0 |
| 作成日 | 2026-02-04 |

---

## 1. 前提条件

| ソフトウェア | バージョン | 確認コマンド |
|-------------|-----------|-------------|
| Node.js | 18.x 以上 | `node -v` |
| npm | 9.x 以上 | `npm -v` |
| IBM Cloud アカウント | - | https://cloud.ibm.com |

---

## 2. IBM Cloudant セットアップ

### 2.1 Cloudant サービスの作成

1. [IBM Cloud コンソール](https://cloud.ibm.com) にログインする
2. 上部の検索バーで「Cloudant」と検索し、**Cloudant** サービスを選択する
3. 以下の設定で作成する:

| 項目 | 設定値 |
|------|--------|
| プラン | Lite（無料）または Standard |
| リージョン | 東京（Tokyo）推奨 |
| 環境 | 任意のサービス名を入力（例: `eisenhower-cloudant`） |
| 認証方式 | **IAM** |

4. **「作成」** をクリックする

### 2.2 サービス資格情報の取得

1. 作成した Cloudant サービスのダッシュボードを開く
2. 左メニューの **「サービス資格情報」** をクリックする
3. **「新規資格情報」** をクリックする
4. 名前を入力し（例: `eisenhower-credentials`）、**「追加」** をクリックする
5. 作成された資格情報の **「資格情報の表示」** をクリックする
6. 以下の値をメモする:

```json
{
  "apikey": "ここの値を CLOUDANT_APIKEY に設定",
  "url": "ここの値を CLOUDANT_URL に設定"
}
```

> **注意**: `apikey` と `url` のみ使用する。他のフィールドは不要。

---

## 3. ローカル開発環境構築

### 3.1 ソースコードの取得

```bash
cd "c:\bob\AI検証\アプリ作成\Claude Code"
```

### 3.2 依存パッケージのインストール

```bash
npm install
```

### 3.3 環境変数の設定

1. `.env.example` をコピーして `.env` を作成する:

```bash
cp .env.example .env
```

2. `.env` を編集し、手順2.2で取得した値を設定する:

```env
CLOUDANT_URL=https://xxxxx.cloudantnosqldb.appdomain.cloud
CLOUDANT_APIKEY=your-actual-api-key-here
CLOUDANT_AUTH_TYPE=iam
CLOUDANT_DB_NAME=eisenhower_matrix
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
```

> **重要**: `.env` ファイルは `.gitignore` に含まれており、Git にはコミットされません。
> APIキーなどの機密情報は絶対にリポジトリにコミットしないでください。

### 3.4 アプリケーションの起動

**開発モード（ファイル変更時に自動再起動）:**

```bash
npm run dev
```

**本番モード:**

```bash
npm start
```

### 3.5 起動確認

起動時に以下のようなログが出力されれば成功:

```
[2026-02-04T05:30:00.000Z] [INFO] データベースの初期化を開始します...
[2026-02-04T05:30:01.000Z] [INFO] データベース 'eisenhower_matrix' を作成しました
[2026-02-04T05:30:02.000Z] [INFO] デザインドキュメント "tasks" を作成/更新しました
[2026-02-04T05:30:02.500Z] [INFO] クエリインデックス "by-quadrant-status-order" を作成しました
[2026-02-04T05:30:02.500Z] [INFO] データベースの初期化が完了しました
[2026-02-04T05:30:02.600Z] [INFO] Eisenhower Matrix サーバーが起動しました: http://localhost:3000
[2026-02-04T05:30:02.600Z] [INFO] 環境: development
```

2回目以降の起動ではデータベースは「既に存在します」と表示される（冪等性の動作）。

---

## 4. 動作確認手順

### 4.1 ブラウザでの確認

1. ブラウザで `http://localhost:3000` を開く
2. 4象限のマトリクスが表示されることを確認する
3. 「+ タスク追加」ボタンでタスクを作成し、正しい象限に配置されることを確認する

### 4.2 API の確認（curl）

```bash
# ヘルスチェック
curl http://localhost:3000/api/health

# タスク作成
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"テストタスク\",\"isImportant\":true,\"isUrgent\":false}"

# 全タスク取得
curl http://localhost:3000/api/tasks
```

### 4.3 データ永続性の確認

1. いくつかのタスクを作成する
2. サーバーを停止する（Ctrl+C）
3. サーバーを再起動する（`npm run dev`）
4. ブラウザをリロードし、タスクが残っていることを確認する

---

## 5. Cloudant ダッシュボードでのDB確認

IBM Cloud コンソールから Cloudant ダッシュボードを開くと、以下を確認できる:

1. **データベース一覧**: `eisenhower_matrix` が作成されていること
2. **ドキュメント一覧**: 作成したタスクが JSON ドキュメントとして保存されていること
3. **デザインドキュメント**: `_design/tasks` が作成されていること
4. **インデックス**: `task-index` が作成されていること

---

## 6. トラブルシューティング

### 6.1 サーバーが起動しない

| 症状 | 原因 | 対処 |
|------|------|------|
| `CLOUDANT_URL 環境変数が未設定です` | `.env` ファイルが存在しないか、値が未設定 | `.env.example` をコピーして `.env` を作成し、正しい値を設定する |
| `CLOUDANT_APIKEY 環境変数が未設定です` | APIキーが未設定 | IBM Cloud から APIキーを取得して設定する |
| `Unauthorized` | APIキーが間違っている | IBM Cloud コンソールで資格情報を再確認する |
| `ENOTFOUND` | URL が間違っている | Cloudant サービス資格情報の `url` を再確認する |
| `EADDRINUSE` | ポート 3000 が使用中 | `.env` の `PORT` を別の値に変更するか、既存プロセスを停止する |

### 6.2 タスクが保存されない

| 症状 | 原因 | 対処 |
|------|------|------|
| 400 エラー | 入力値バリデーションエラー | レスポンスの `details` を確認して入力値を修正する |
| 409 エラー | ドキュメント競合 | ブラウザをリロードして最新データを取得してから再試行する |
| 503 エラー | Cloudant 接続エラー | IBM Cloud のサービス状況を確認する。時間を置いて再試行する |

### 6.3 ドラッグ&ドロップが動作しない

- **Safari での動作不良**: Safari は HTML5 D&D の実装が一部異なる場合がある。Chrome/Firefox/Edge での利用を推奨する
- **モバイル**: タッチデバイスでは HTML5 D&D API は動作しない。モバイルでは編集モーダルから象限を変更する

---

## 7. npm スクリプト一覧

| コマンド | 説明 |
|---------|------|
| `npm start` | 本番モードでサーバーを起動する |
| `npm run dev` | 開発モードでサーバーを起動する（nodemon による自動再起動） |
