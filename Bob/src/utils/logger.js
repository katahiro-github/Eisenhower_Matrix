/**
 * ロギングユーティリティ
 * アプリケーション全体のログ出力を管理する
 */

/**
 * ログレベル
 */
const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG',
};

/**
 * ログメッセージをフォーマットする
 * @param {string} level - ログレベル
 * @param {string} message - ログメッセージ
 * @param {Object} meta - 追加情報
 * @returns {string} フォーマットされたログメッセージ
 */
function formatLog(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level}] ${message}${metaStr}`;
}

/**
 * エラーログを出力
 * @param {string} message - ログメッセージ
 * @param {Object} meta - 追加情報
 */
function error(message, meta = {}) {
  console.error(formatLog(LOG_LEVELS.ERROR, message, meta));
}

/**
 * 警告ログを出力
 * @param {string} message - ログメッセージ
 * @param {Object} meta - 追加情報
 */
function warn(message, meta = {}) {
  console.warn(formatLog(LOG_LEVELS.WARN, message, meta));
}

/**
 * 情報ログを出力
 * @param {string} message - ログメッセージ
 * @param {Object} meta - 追加情報
 */
function info(message, meta = {}) {
  console.log(formatLog(LOG_LEVELS.INFO, message, meta));
}

/**
 * デバッグログを出力
 * @param {string} message - ログメッセージ
 * @param {Object} meta - 追加情報
 */
function debug(message, meta = {}) {
  if (process.env.NODE_ENV === 'development') {
    console.log(formatLog(LOG_LEVELS.DEBUG, message, meta));
  }
}

/**
 * HTTPリクエストログを出力
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 */
function logRequest(req, res) {
  const meta = {
    method: req.method,
    url: req.url,
    status: res.statusCode,
    ip: req.ip,
  };
  info('HTTPリクエスト', meta);
}

module.exports = {
  error,
  warn,
  info,
  debug,
  logRequest,
  LOG_LEVELS,
};

// Made with Bob
