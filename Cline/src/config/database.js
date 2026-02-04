/**
 * データベース接続設定
 * IBM Cloud Cloudantへの接続を管理するモジュール
 */

const { CloudantV1 } = require('@ibm-cloud/cloudant');
const { IamAuthenticator } = require('@ibm-cloud/cloudant');

/**
 * Cloudant接続クライアントを初期化
 * @returns {Object} Cloudantクライアントとデータベース情報
 */
function initCloudant() {
  // 環境変数から接続情報を取得
  const cloudantUrl = process.env.CLOUDANT_URL;
  const apiKey = process.env.CLOUDANT_APIKEY;
  const dbName = process.env.CLOUDANT_DB_NAME;

  // 必須環境変数のチェック
  if (!cloudantUrl || !apiKey || !dbName) {
    throw new Error(
      '環境変数が設定されていません: CLOUDANT_URL, CLOUDANT_APIKEY, CLOUDANT_DB_NAME を確認してください'
    );
  }

  // IAM認証の設定
  const authenticator = new IamAuthenticator({
    apikey: apiKey,
  });

  // Cloudantクライアントの作成
  const cloudant = CloudantV1.newInstance({
    authenticator: authenticator,
  });

  cloudant.setServiceUrl(cloudantUrl);

  return {
    client: cloudant,
    dbName: dbName,
  };
}

/**
 * データベースの存在確認と作成
 * @param {Object} cloudant - Cloudantクライアント
 * @param {string} dbName - データベース名
 */
async function ensureDatabase(cloudant, dbName) {
  try {
    // データベースの存在確認
    await cloudant.getDatabaseInformation({ db: dbName });
    console.log(`データベース '${dbName}' に接続しました`);
  } catch (error) {
    if (error.status === 404) {
      // データベースが存在しない場合は作成
      console.log(`データベース '${dbName}' が存在しないため作成します...`);
      try {
        await cloudant.putDatabase({ db: dbName });
        console.log(`データベース '${dbName}' を作成しました`);
      } catch (createError) {
        console.error('データベース作成エラー:', createError);
        throw createError;
      }
    } else {
      console.error('データベース接続エラー:', error);
      throw error;
    }
  }
}

/**
 * データベース接続のテスト
 * @param {Object} cloudant - Cloudantクライアント
 * @param {string} dbName - データベース名
 */
async function testConnection(cloudant, dbName) {
  try {
    const info = await cloudant.getDatabaseInformation({ db: dbName });
    console.log('Cloudantに正常に接続しました');
    console.log(`データベース: ${info.result.db_name}`);
    console.log(`ドキュメント数: ${info.result.doc_count}`);
    return true;
  } catch (error) {
    console.error('接続テスト失敗:', error);
    return false;
  }
}

module.exports = {
  initCloudant,
  ensureDatabase,
  testConnection,
};
