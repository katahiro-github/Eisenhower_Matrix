# セットアップガイド
## 4象限TODOリストアプリケーション

このガイドでは、アプリケーションを最初から動作させるまでの手順を説明します。

## 📋 前提条件

以下がインストールされていることを確認してください：

- **Node.js** 18.x以上
- **npm** (Node.jsに付属)
- **IBM Cloudアカウント**（無料アカウントでOK）

## 🚀 クイックスタート

### ステップ1: 依存パッケージのインストール

```bash
npm install
```

### ステップ2: IBM Cloud Cloudantの設定

1. [IBM Cloud](https://cloud.ibm.com/)にログイン
2. Cloudantサービスを作成（Liteプラン推奨）
3. データベース `todo_quadrant_db` を作成
4. サービス資格情報を取得

詳細は [`docs/06_Cloudant_DB作成手順書.md`](docs/06_Cloudant_DB作成手順書.md) を参照してください。

### ステップ3: 環境変数の設定

`.env.example` をコピーして `.env` ファイルを作成：

```bash
cp .env.example .env
```

`.env` ファイルを編集して、Cloudantの認証情報を設定：

```env
PORT=3000
NODE_ENV=development

CLOUDANT_URL=https://your-account.cloudantnosqldb.appdomain.cloud
CLOUDANT_APIKEY=your-api-key-here
CLOUDANT_DB_NAME=todo_quadrant_db
```

### ステップ4: アプリケーションの起動

```bash
npm start
```

または、開発モード（自動再起動）：

```bash
npm run dev
```

### ステップ5: アプリケーションへのアクセス

ブラウザで以下のURLにアクセス：

```
http://localhost:3000
```

## ✅ 動作確認

### 1. ヘルスチェック

ブラウザまたはcurlで以下にアクセス：

```bash
curl http://localhost:3000/health
```

**成功時のレスポンス例：**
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

### 2. タスクの作成

1. 「+ 新規タスク」ボタンをクリック
2. タイトル、説明、象限を入力
3. 「保存」ボタンをクリック
4. タスクが該当する象限に表示されることを確認

### 3. タスクの操作

- **完了/未完了**: チェックボックスをクリック
- **編集**: 「編集」ボタンをクリック
- **削除**: 「削除」ボタンをクリック
- **移動**: タスクをドラッグして別の象限にドロップ

## 🔧 トラブルシューティング

### データベース接続エラー

**症状**: `database: disconnected`

**対処法**:
1. `.env` ファイルの設定を確認
2. Cloudant URLとAPIキーが正しいか確認
3. IBM CloudでCloudantサービスが起動しているか確認

### ポートが使用中

**症状**: `Error: listen EADDRINUSE`

**対処法**:
```bash
# .envファイルでポートを変更
PORT=3001
```

### モジュールが見つからない

**症状**: `Cannot find module`

**対処法**:
```bash
npm install
```

## 📁 プロジェクト構造

```
todo-quadrant-app/
├── docs/                    # 設計書
├── src/                     # バックエンドソースコード
│   ├── config/             # 設定
│   ├── models/             # データモデル
│   ├── routes/             # APIルート
│   ├── controllers/        # コントローラー
│   ├── middleware/         # ミドルウェア
│   └── utils/              # ユーティリティ
├── public/                  # フロントエンド
│   ├── css/                # スタイルシート
│   └── js/                 # JavaScript
├── .env                     # 環境変数（要作成）
├── .env.example            # 環境変数サンプル
├── package.json            # npm設定
├── server.js               # サーバー起動
└── README.md               # プロジェクト説明
```

## 📚 ドキュメント

詳細なドキュメントは `docs/` ディレクトリにあります：

1. [システム要件定義書](docs/01_システム要件定義書.md)
2. [データベース設計書](docs/02_データベース設計書.md)
3. [API設計書](docs/03_API設計書.md)
4. [UI/UX設計書](docs/04_UI_UX設計書.md)
5. [プロジェクト構造設計書](docs/05_プロジェクト構造設計書.md)
6. [Cloudant DB作成手順書](docs/06_Cloudant_DB作成手順書.md)

## 🎯 主な機能

- ✅ 4象限でのタスク管理
- ✅ タスクの作成・編集・削除
- ✅ タスクの完了/未完了切り替え
- ✅ ドラッグ&ドロップで象限間を移動
- ✅ データの永続化（Cloudant）
- ✅ レスポンシブデザイン

## 🔐 セキュリティ

- `.env` ファイルは **絶対に** Gitにコミットしないでください
- `.gitignore` に `.env` が含まれていることを確認してください
- 本番環境では適切なCORS設定を行ってください

## 📝 開発モード

開発時は `nodemon` を使用して自動再起動：

```bash
npm run dev
```

## 🚢 本番環境へのデプロイ

本番環境では以下を確認してください：

1. `NODE_ENV=production` を設定
2. 適切なCORS設定
3. HTTPS接続
4. 環境変数の安全な管理
5. ログの適切な管理

## 💡 ヒント

- タスクが多い場合は、象限ごとにフィルタリングできます
- モバイルデバイスではドラッグ&ドロップが無効化されます
- キーボードショートカット: `Esc` でモーダルを閉じる

## 🆘 サポート

問題が発生した場合：

1. [トラブルシューティング](#-トラブルシューティング)セクションを確認
2. [設計書](docs/)の該当セクションを確認
3. コンソールのエラーメッセージを確認

## 📄 ライセンス

このプロジェクトは企業内での使用を想定しています。

---

**作成日**: 2026-02-04  
**バージョン**: 1.0.0