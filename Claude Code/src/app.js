/**
 * Express アプリケーション設定
 *
 * ミドルウェアの登録、ルートのマウント、エラーハンドラの設定を行う。
 * テスト時にも再利用可能なように、server.js とは分離している。
 */
'use strict';

const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const taskRoutes = require('./routes/tasks');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// --- ミドルウェア ---
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// --- 静的ファイル配信 ---
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- API ルート ---
app.use('/api/tasks', taskRoutes);

// --- ヘルスチェック ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- グローバルエラーハンドラ ---
app.use(errorHandler);

module.exports = app;
