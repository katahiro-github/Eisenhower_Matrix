/**
 * ログユーティリティ
 *
 * アプリケーション全体で統一的なログ出力を行うためのモジュール。
 * 将来的に Winston 等のライブラリに置き換え可能な構造にしている。
 */
'use strict';

const LOG_LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };

const currentLevel = LOG_LEVELS[process.env.LOG_LEVEL] ?? LOG_LEVELS.info;

function formatMessage(level, args) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}]`;
}

const logger = {
  error(...args) {
    if (currentLevel >= LOG_LEVELS.error) {
      console.error(formatMessage('error', args), ...args);
    }
  },
  warn(...args) {
    if (currentLevel >= LOG_LEVELS.warn) {
      console.warn(formatMessage('warn', args), ...args);
    }
  },
  info(...args) {
    if (currentLevel >= LOG_LEVELS.info) {
      console.log(formatMessage('info', args), ...args);
    }
  },
  debug(...args) {
    if (currentLevel >= LOG_LEVELS.debug) {
      console.log(formatMessage('debug', args), ...args);
    }
  },
};

module.exports = logger;
