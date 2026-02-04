/**
 * サーバー起動ファイル
 * アプリケーションのエントリーポイント
 */

// 環境変数の読み込み
require('dotenv').config();

const app = require('./src/app');
const { initDatabase } = require('./src/config/database');
const logger = require('./src/utils/logger');

// ポート設定
const PORT = process.env.PORT || 3000;

/**
 * サーバーを起動する
 */
async function startServer() {
  try {
    // データベースの初期化
    logger.info('データベースを初期化しています...');
    await initDatabase();
    logger.info('✓ データベースの初期化が完了しました');

    // サーバー起動
    app.listen(PORT, () => {
      logger.info(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 4象限TODOリストアプリケーション                        ║
║                                                            ║
║   サーバーが起動しました                                    ║
║   ポート: ${PORT}                                          ║
║   環境: ${process.env.NODE_ENV || 'development'}           ║
║                                                            ║
║   アクセス: http://localhost:${PORT}                       ║
║   ヘルスチェック: http://localhost:${PORT}/health          ║
║   API: http://localhost:${PORT}/api/todos                  ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `);
    });

    // プロセス終了時の処理
    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    logger.error('サーバーの起動に失敗しました', { error: error.message });
    process.exit(1);
  }
}

/**
 * グレースフルシャットダウン
 */
function gracefulShutdown() {
  logger.info('サーバーをシャットダウンしています...');
  process.exit(0);
}

// サーバー起動
startServer();

// Made with Bob
