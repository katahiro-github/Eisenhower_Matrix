# Eisenhower Matrix TODO

アイゼンハワーマトリクス（重要/重要でない × 緊急/緊急でない）に基づく4象限タスク管理アプリケーション。

## 技術スタック

- **Backend**: Node.js + Express
- **Database**: IBM Cloudant (CouchDB互換)
- **Frontend**: Vanilla HTML/CSS/JavaScript

## クイックスタート

```bash
# 1. 依存パッケージのインストール
npm install

# 2. 環境変数の設定
cp .env.example .env
# .env を編集して Cloudant の接続情報を設定

# 3. 開発サーバーの起動
npm run dev
```

ブラウザで `http://localhost:3000` を開く。

## 環境変数

| 変数名 | 必須 | 説明 |
|--------|------|------|
| `CLOUDANT_URL` | はい | Cloudant インスタンスの URL |
| `CLOUDANT_APIKEY` | はい | IAM API キー |
| `CLOUDANT_AUTH_TYPE` | いいえ | 認証タイプ（デフォルト: `iam`） |
| `CLOUDANT_DB_NAME` | いいえ | データベース名（デフォルト: `eisenhower_matrix`） |
| `PORT` | いいえ | サーバーポート（デフォルト: `3000`） |

## npm スクリプト

| コマンド | 説明 |
|---------|------|
| `npm start` | 本番モードで起動 |
| `npm run dev` | 開発モードで起動（自動再起動） |

## 設計書

設計書は `docs/` ディレクトリに格納:

| ファイル | 内容 |
|---------|------|
| [01_basic-design.md](docs/01_basic-design.md) | 基本設計書 |
| [02_detailed-design.md](docs/02_detailed-design.md) | 詳細設計書 |
| [03_db-design.md](docs/03_db-design.md) | DB設計書 |
| [04_api-specification.md](docs/04_api-specification.md) | API仕様書 |
| [05_setup-guide.md](docs/05_setup-guide.md) | 環境構築手順書 |

## ディレクトリ構成

```
├── docs/           # 設計書
├── public/         # フロントエンド（静的ファイル）
│   ├── index.html
│   ├── css/
│   └── js/
├── src/            # バックエンド
│   ├── server.js   # エントリポイント
│   ├── app.js      # Express設定
│   ├── config/     # 設定管理
│   ├── db/         # Cloudant接続・初期化
│   ├── routes/     # ルーティング
│   ├── controllers/# コントローラ
│   ├── services/   # ビジネスロジック
│   ├── middleware/  # ミドルウェア
│   └── utils/      # ユーティリティ
├── .env.example    # 環境変数テンプレート
└── package.json
```
