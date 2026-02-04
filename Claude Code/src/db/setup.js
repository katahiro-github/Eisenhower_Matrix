/**
 * データベース初期化モジュール
 *
 * サーバー起動時に呼び出され、以下を実行する:
 *   1. データベースの作成（存在しなければ）
 *   2. デザインドキュメント（MapReduce ビュー）の作成/更新
 *   3. Cloudant Query インデックスの作成
 *
 * 冪等性を保証しており、何度実行しても安全。
 */
'use strict';

const client = require('./client');
const config = require('../config');
const logger = require('../utils/logger');

const DB_NAME = config.cloudant.dbName;

/**
 * デザインドキュメントのビュー定義
 */
const DESIGN_DOC_VIEWS = {
  by_quadrant: {
    map: "function(doc) { if (doc.type === 'task') { emit([doc.quadrant, doc.displayOrder], null); } }",
  },
  by_quadrant_completed: {
    map: "function(doc) { if (doc.type === 'task') { emit([doc.quadrant, doc.completed, doc.displayOrder], null); } }",
  },
  all_tasks: {
    map: "function(doc) { if (doc.type === 'task') { emit(doc.createdAt, null); } }",
  },
};

/**
 * データベースを作成する（既に存在する場合はスキップ）
 */
async function createDatabase() {
  try {
    await client.putDatabase({ db: DB_NAME });
    logger.info(`データベース '${DB_NAME}' を作成しました`);
  } catch (err) {
    if (err.status === 412) {
      logger.info(`データベース '${DB_NAME}' は既に存在します`);
    } else {
      throw err;
    }
  }
}

/**
 * デザインドキュメントを作成または更新する
 */
async function createDesignDocument() {
  const designDoc = {
    views: DESIGN_DOC_VIEWS,
  };

  try {
    // 既存のデザインドキュメントがあれば _rev を取得
    const existing = await client.getDesignDocument({
      db: DB_NAME,
      ddoc: 'tasks',
    });
    designDoc._rev = existing.result._rev;
  } catch (err) {
    if (err.status !== 404) {
      throw err;
    }
    // 404: まだ存在しない → _rev 不要
  }

  await client.putDesignDocument({
    db: DB_NAME,
    designDocument: designDoc,
    ddoc: 'tasks',
  });
  logger.info('デザインドキュメント "tasks" を作成/更新しました');
}

/**
 * Cloudant Query インデックスを作成する
 */
async function createIndexes() {
  try {
    await client.postIndex({
      db: DB_NAME,
      ddoc: 'task-index',
      name: 'by-quadrant-status-order',
      index: {
        fields: ['type', 'quadrant', 'completed', 'displayOrder'],
      },
      type: 'json',
    });
    logger.info('クエリインデックス "by-quadrant-status-order" を作成しました');
  } catch (err) {
    // 既に存在する場合のエラーは無視
    if (err.status === 409) {
      logger.info('クエリインデックスは既に存在します');
    } else {
      logger.warn('インデックス作成警告:', err.message);
    }
  }
}

/**
 * データベース初期化のエントリポイント
 * サーバー起動時に1回だけ呼び出す。
 */
async function initializeDatabase() {
  logger.info('データベースの初期化を開始します...');
  await createDatabase();
  await createDesignDocument();
  await createIndexes();
  logger.info('データベースの初期化が完了しました');
}

module.exports = { initializeDatabase };
