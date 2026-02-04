/**
 * アプリケーション設定モジュール
 *
 * 環境変数を読み込み、バリデーションを行い、設定オブジェクトとしてエクスポートする。
 * 全モジュールはこのファイルから設定を参照すること。
 */
'use strict';

require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  cloudant: {
    dbName: process.env.CLOUDANT_DB_NAME || 'eisenhower_matrix',
    // URL, APIKEY, AUTH_TYPE は @ibm-cloud/cloudant SDK が
    // 環境変数 CLOUDANT_URL, CLOUDANT_APIKEY, CLOUDANT_AUTH_TYPE から自動的に読み込む
  },
};

/**
 * 必須の環境変数が設定されているかを検証する。
 * 不足がある場合は Error をスローする。
 */
function validateConfig() {
  const errors = [];

  if (!process.env.CLOUDANT_URL) {
    errors.push('CLOUDANT_URL 環境変数が未設定です');
  }
  if (!process.env.CLOUDANT_APIKEY) {
    errors.push('CLOUDANT_APIKEY 環境変数が未設定です');
  }

  if (errors.length > 0) {
    throw new Error(
      '設定バリデーションエラー:\n  - ' + errors.join('\n  - ')
    );
  }
}

module.exports = { ...config, validateConfig };
