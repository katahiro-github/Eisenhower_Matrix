# 4象限TODOリストアプリケーション

重要度と緊急度の2軸でタスクを管理できる4象限TODOリストアプリケーションです。
IBM Cloud Cloudantを使用してデータを永続化し、アプリケーション再起動後もデータが保持されます。

## 📋 目次

- [概要](#概要)
- [機能](#機能)
- [技術スタック](#技術スタック)
- [プロジェクト構造](#プロジェクト構造)
- [セットアップ手順](#セットアップ手順)
- [使い方](#使い方)
- [設計書](#設計書)
- [開発ガイド](#開発ガイド)
- [トラブルシューティング](#トラブルシューティング)

## 概要

このアプリケーションは、タスクを以下の4つの象限に分類して管理します：

| 象限 | 分類 | 説明 |
|------|------|------|
| 第1象限 | 重要かつ緊急 | 最優先で対応すべきタスク |
| 第2象限 | 重要だが緊急でない | 計画的に取り組むべきタスク |
| 第3象限 | 重要でないが緊急 | 委譲や効率化を検討すべきタスク |
| 第4象限 | 重要でも緊急でもない | 削減や後回しを検討すべきタスク |

## 機能

### 基本機能
- ✅ タスクの作成（タイトル、説明、象限を指定）
- ✅ タスクの表示（4象限グリッドビュー）
- ✅ タスクの編集
- ✅ タスクの削除
- ✅ タスクの完了/未完了切り替え
- ✅ ドラッグ&ドロップで象限間を移動
- ✅ データの永続化（Cloudant）

### UI/UX
- 直感的な4象限グリッドレイアウト
- 象限ごとに色分けされた視覚的なデザイン
- レスポンシブデザイン（デスクトップ・タブレット対応）
- スムーズなアニメーション

## 技術スタック

### バックエンド
- **Node.js** 18.x以上
- **Express.js** - Webフレームワーク
- **@ibm-cloud/cloudant** - Cloudant Node.js SDK
- **dotenv** - 環境変数管理

### フロントエンド
- **HTML5** - セマンティックなマークアップ
- **CSS3** - レスポンシブデザイン
- **JavaScript (ES6+)** - Fetch API使用

### データベース
- **IBM Cloud Cloudant** - CouchDB互換のNoSQLデータベース

## プロジェクト構造

```
todo-quadrant-app/
├── docs/                           # 設計書・ドキュメント
│   ├── 01_システム要件定義書.md
│   ├── 02_データベース設計書.md
│   ├── 03_API設計書.md
│   ├── 04_UI_UX設計書.md
│   ├── 05_プロジェクト構造設計書.md
│   └── 06_Cloudant_DB作成手順書.md
│
├── src/                            # ソースコード
│   ├── config/                     # 設定ファイル
│   │   └── database.js            # データベース接続設定
│   ├── models/                     # データモデル
│   │   └── Todo.js                # TODOモデル
│   ├── routes/                     # APIルート
│   │   └── todos.js               # TODO関連のルート
│   ├── controllers/                # コントローラー
│   │   └── todoController.js      # TODOのビジネスロジック
│   ├── middleware/                 # ミドルウェア
│   │   ├── errorHandler.js        # エラーハンドリング
│   │   └── validator.js           # バリデーション
│   ├── utils/                      # ユーティリティ
│   │   └── logger.js              # ロギング
│   └── app.js                      # Expressアプリケーション設定
│
├── public/                         # 静的ファイル
│   ├── index.html                 # メインHTML
│   ├── css/
│   │   └── style.css              # スタイルシート
│   └── js/
│       ├── app.js                 # メインJavaScript
│       ├── api.js                 # API通信モジュール
│       ├── ui.js                  # UI操作モジュール
│       └── dragdrop.js            # ドラッグ&ドロップ機能
│
├── .env.example                    # 環境変数のサンプル
├── .gitignore                      # Git除外設定
├── package.json                    # npm設定
├── server.js                       # サーバー起動ファイル
└── README.md                       # このファイル
```

## セットアップ手順

### 1. 前提条件

- Node.js 18.x以上がインストールされていること
- IBM Cloudアカウントを持っていること
- Gitがインストールされていること（オプション）

### 2. プロジェクトのクローン

```bash
git clone <repository-url>
cd todo-quadrant-app
```

### 3. 依存パッケージのインストール

```bash
npm install
```

### 4. IBM Cloud Cloudantの設定

詳細は [`docs/06_Cloudant_DB作成手順書.md`](docs/06_Cloudant_DB作成手順書.md) を参照してください。

**概要**:
1. IBM Cloudにログイン
2. Cloudantサービスを作成
3. データベース `todo_quadrant_db` を作成
4. サービス資格情報を取得

### 5. 環境変数の設定

`.env.example` をコピーして `.env` ファイルを作成:

```bash
cp .env.example .env
```

`.env` ファイルを編集して、Cloudantの認証情報を設定:

```env
# サーバー設定
PORT=3000
NODE_ENV=development

# IBM Cloud Cloudant設定
CLOUDANT_URL=https://your-account.cloudantnosqldb.appdomain.cloud
CLOUDANT_APIKEY=your-api-key-here
CLOUDANT_DB_NAME=todo_quadrant_db
```

### 6. アプリケーションの起動

```bash
npm start
```

開発モード（自動再起動）:

```bash
npm run dev
```

### 7. アプリケーションへのアクセス

ブラウザで以下のURLにアクセス:

```
http://localhost:3000
```

## 使い方

### タスクの作成

1. 画面右上の「+ 新規タスク」ボタンをクリック
2. タイトル、説明、象限を入力
3. 「保存」ボタンをクリック

### タスクの編集

1. タスクカードの「編集」ボタンをクリック
2. 内容を変更
3. 「保存」ボタンをクリック

### タスクの削除

1. タスクカードの「削除」ボタンをクリック
2. 確認ダイアログで「削除」をクリック

### タスクの完了/未完了切り替え

- タスクカードのチェックボックスをクリック

### タスクの象限間移動

- タスクカードをドラッグして別の象限にドロップ

## 設計書

詳細な設計書は `docs/` ディレクトリに格納されています：

1. [システム要件定義書](docs/01_システム要件定義書.md) - プロジェクトの概要と要件
2. [データベース設計書](docs/02_データベース設計書.md) - データモデルとスキーマ
3. [API設計書](docs/03_API設計書.md) - RESTful APIの仕様
4. [UI/UX設計書](docs/04_UI_UX設計書.md) - ユーザーインターフェース設計
5. [プロジェクト構造設計書](docs/05_プロジェクト構造設計書.md) - ファイル構成と役割
6. [Cloudant DB作成手順書](docs/06_Cloudant_DB作成手順書.md) - データベースセットアップ
7. [トラブルシューティング](docs/07_トラブルシューティング.md) - よくある問題と解決方法

## 開発ガイド

### コーディング規約

- **JavaScript**: ES6+構文、セミコロン使用、シングルクォート
- **インデント**: 2スペース
- **命名規則**: 
  - 変数・関数: camelCase
  - クラス: PascalCase
  - 定数: UPPER_SNAKE_CASE

### コメント規約

```javascript
/**
 * 関数の説明
 * @param {Type} paramName - パラメータの説明
 * @returns {Type} 戻り値の説明
 */
function exampleFunction(paramName) {
  // 処理の説明
  return result;
}
```

### APIエンドポイント

| メソッド | エンドポイント | 説明 |
|---------|---------------|------|
| GET | `/api/todos` | 全タスク取得 |
| GET | `/api/todos/:id` | 特定タスク取得 |
| POST | `/api/todos` | タスク作成 |
| PUT | `/api/todos/:id` | タスク更新 |
| DELETE | `/api/todos/:id` | タスク削除 |
| GET | `/health` | ヘルスチェック |

詳細は [API設計書](docs/03_API設計書.md) を参照してください。

### テスト

```bash
# ユニットテスト（将来実装予定）
npm test

# 統合テスト（将来実装予定）
npm run test:integration
```

## トラブルシューティング

### データベース接続エラー

**症状**: `database: disconnected`

**対処法**:
1. `.env` ファイルの `CLOUDANT_URL` と `CLOUDANT_APIKEY` を確認
2. IBM Cloudでサービスが起動しているか確認
3. ネットワーク接続を確認

### ポートが使用中

**症状**: `Error: listen EADDRINUSE: address already in use :::3000`

**対処法**:
1. 別のポートを使用: `.env` ファイルで `PORT=3001` に変更
2. または、使用中のプロセスを終了

### モジュールが見つからない

**症状**: `Error: Cannot find module 'express'`

**対処法**:
```bash
npm install
```

## ライセンス

このプロジェクトは企業内での使用を想定しています。

## 作成者

アプリケーションエンジニア

## バージョン履歴

- **v1.0.2** (2026-02-04) - バグ修正
  - ドラッグ&ドロップ機能のDOM要素取得エラーを修正
  - 象限間のタスク移動が正常に動作するように修正

- **v1.0.1** (2026-02-04) - バグ修正
  - Cloudantインデックスエラーを修正（ソートをアプリケーション側で実行）
  - トラブルシューティングドキュメントを追加

- **v1.0.0** (2026-02-04) - 初回リリース
  - 4象限TODOリスト機能
  - Cloudant連携
  - ドラッグ&ドロップ機能

## 今後の拡張予定

- [ ] ユーザー認証機能
- [ ] 複数ユーザーでのタスク共有
- [ ] タスクの期限設定とリマインダー
- [ ] タスクの検索・フィルタリング機能
- [ ] タスクの統計・レポート機能
- [ ] モバイルアプリ版

## サポート

問題が発生した場合は、以下を確認してください：

1. [トラブルシューティング](#トラブルシューティング)セクション
2. [設計書](docs/)の該当セクション
3. IBM Cloud Cloudantの[公式ドキュメント](https://cloud.ibm.com/docs/Cloudant)

---

**最終更新**: 2026-02-04