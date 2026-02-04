/**
 * メインサーバーファイル
 * アイゼンハワーマトリックス TODOリスト アプリケーション
 * 
 * このファイルはアプリケーションのエントリーポイントです
 */

// 環境変数を読み込み
require('dotenv').config();

const express = require('express');
const path = require('path');
const { initCloudant, ensureDatabase, testConnection } = require('./config/database');
const createTodoRouter = require('./routes/todos');

// Expressアプリケーションを作成
const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア設定
app.use(express.json()); // JSONボディパーサー
app.use(express.urlencoded({ extended: true })); // URLエンコードボディパーサー

// 静的ファイルの提供（public フォルダ）
app.use(express.static(path.join(__dirname, 'public')));

// ログミドルウェア（開発環境用）
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Cloudant接続の初期化
let cloudantClient;
let dbName;

/**
 * データベース接続を初期化
 */
async function initializeDatabase() {
  try {
    console.log('Cloudantへの接続を開始します...');
    
    // Cloudantクライアントを初期化
    const { client, dbName: database } = initCloudant();
    cloudantClient = client;
    dbName = database;
    
    // データベースの存在確認（なければ作成）
    await ensureDatabase(cloudantClient, dbName);
    
    // 接続テスト
    await testConnection(cloudantClient, dbName);
    
    console.log('データベース初期化完了\n');
  } catch (error) {
    console.error('データベース接続エラー:', error.message);
    console.error('環境変数を確認してください (.env ファイル)');
    process.exit(1);
  }
}

/**
 * ルートの設定
 */
function setupRoutes() {
  // ヘルスチェックエンドポイント
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: dbName,
    });
  });

  // Todo APIルートを設定
  app.use('/api/todos', createTodoRouter(cloudantClient, dbName));

  // ルートパスでindex.htmlを提供
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  // 404エラーハンドリング
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: 'リクエストされたリソースが見つかりません',
    });
  });

  // エラーハンドリングミドルウェア
  app.use((err, req, res, next) => {
    console.error('サーバーエラー:', err);
    res.status(500).json({
      success: false,
      error: 'サーバー内部エラーが発生しました',
    });
  });
}

/**
 * サーバーを起動
 */
async function startServer() {
  try {
    // データベース初期化
    await initializeDatabase();
    
    // ルート設定
    setupRoutes();
    
    // サーバー起動
    app.listen(PORT, () => {
      console.log('===========================================');
      console.log('アイゼンハワーマトリックス TODOリスト');
      console.log('===========================================');
      console.log(`サーバーがポート${PORT}で起動しました`);
      console.log(`アプリケーションURL: http://localhost:${PORT}`);
      console.log(`ヘルスチェック: http://localhost:${PORT}/health`);
      console.log(`API エンドポイント: http://localhost:${PORT}/api/todos`);
      console.log('===========================================\n');
      console.log('サーバーを停止するには Ctrl+C を押してください\n');
    });
  } catch (error) {
    console.error('サーバー起動エラー:', error);
    process.exit(1);
  }
}

// グレースフルシャットダウン
process.on('SIGINT', () => {
  console.log('\n\nサーバーをシャットダウンしています...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\nサーバーをシャットダウンしています...');
  process.exit(0);
});

// 未処理の例外をキャッチ
process.on('uncaughtException', (error) => {
  console.error('未処理の例外:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未処理のPromise拒否:', reason);
  process.exit(1);
});

// サーバー起動
startServer();
