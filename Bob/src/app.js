/**
 * Expressアプリケーション設定
 * ミドルウェア、ルーティング、エラーハンドリングを設定する
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const todoRoutes = require('./routes/todos');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { checkConnection } = require('./config/database');
const logger = require('./utils/logger');

// Expressアプリケーションの作成
const app = express();

// ミドルウェアの設定
// JSONリクエストボディのパース
app.use(express.json());

// URLエンコードされたリクエストボディのパース
app.use(express.urlencoded({ extended: true }));

// CORS設定（開発環境では全オリジン許可）
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.ALLOWED_ORIGINS?.split(',') || '*'
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// 静的ファイルの配信
app.use(express.static(path.join(__dirname, '../public')));

// リクエストログ
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// ルートエンドポイント
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ヘルスチェックエンドポイント
app.get('/health', async (req, res) => {
  try {
    const dbConnected = await checkConnection();
    
    const health = {
      status: dbConnected ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        api: 'up',
        database: dbConnected ? 'connected' : 'disconnected',
      },
    };

    if (!dbConnected) {
      health.error = 'Cloudantへの接続に失敗しました';
      return res.status(503).json(health);
    }

    res.status(200).json(health);
  } catch (error) {
    logger.error('ヘルスチェックに失敗しました', { error: error.message });
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        api: 'up',
        database: 'error',
      },
      error: error.message,
    });
  }
});

// APIルート
app.use('/api/todos', todoRoutes);

// 404エラーハンドラー（存在しないルート）
app.use(notFoundHandler);

// エラーハンドラー（最後に配置）
app.use(errorHandler);

module.exports = app;

// Made with Bob
