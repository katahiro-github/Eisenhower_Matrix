/**
 * グローバルエラーハンドリングミドルウェア
 *
 * Express のエラーハンドラとして登録し、
 * 全ルートで発生した例外を統一フォーマットでレスポンスする。
 */
'use strict';

const logger = require('../utils/logger');

/**
 * エラーコードと HTTP ステータスの対応表
 */
const ERROR_STATUS_MAP = {
  VALIDATION_ERROR: 400,
  TASK_NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
  DB_CONNECTION_ERROR: 503,
};

// eslint-disable-next-line no-unused-vars -- Express はエラーハンドラを4引数で識別する
function errorHandler(err, req, res, next) {
  // Cloudant SDK のエラーは status プロパティを持つ
  const status = err.statusCode || err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';

  // 500系エラーはスタックトレースをログに出力
  if (status >= 500) {
    logger.error(`[${req.method} ${req.path}]`, err);
  } else {
    logger.warn(`[${req.method} ${req.path}] ${status} ${err.message}`);
  }

  res.status(status).json({
    success: false,
    error: status >= 500 ? 'Internal server error' : err.message,
    code,
    details: err.details || [],
  });
}

module.exports = errorHandler;
