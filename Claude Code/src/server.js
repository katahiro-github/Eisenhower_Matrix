/**
 * サーバーエントリポイント
 *
 * 起動時に以下を順番に実行する:
 *   1. 環境変数バリデーション
 *   2. データベース初期化（DB・ビュー・インデックス作成）
 *   3. Express サーバーの起動
 */
'use strict';

require('dotenv').config();

const config = require('./config');
const { initializeDatabase } = require('./db/setup');
const app = require('./app');
const logger = require('./utils/logger');

async function start() {
  try {
    // 1. 設定バリデーション
    config.validateConfig();

    // 2. データベース初期化（冪等）
    await initializeDatabase();

    // 3. サーバー起動
    app.listen(config.port, () => {
      logger.info(`Eisenhower Matrix サーバーが起動しました: http://localhost:${config.port}`);
      logger.info(`環境: ${config.nodeEnv}`);
    });
  } catch (err) {
    logger.error('サーバーの起動に失敗しました:', err.message);
    process.exit(1);
  }
}

start();
