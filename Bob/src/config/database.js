/**
 * データベース接続設定モジュール
 * IBM Cloud Cloudantへの接続を管理する
 */

const { CloudantV1 } = require('@ibm-cloud/cloudant');
const { IamAuthenticator } = require('@ibm-cloud/cloudant/auth');

// Cloudantクライアントのインスタンス
let cloudantClient = null;
let database = null;

/**
 * Cloudantクライアントを初期化する
 * @returns {CloudantV1} Cloudantクライアントインスタンス
 */
function initCloudantClient() {
  if (cloudantClient) {
    return cloudantClient;
  }

  try {
    // 環境変数の確認
    if (!process.env.CLOUDANT_URL || !process.env.CLOUDANT_APIKEY) {
      throw new Error('Cloudant接続情報が設定されていません。.envファイルを確認してください。');
    }

    // IAM認証の設定
    const authenticator = new IamAuthenticator({
      apikey: process.env.CLOUDANT_APIKEY,
    });

    // Cloudantクライアントの作成
    cloudantClient = CloudantV1.newInstance({
      authenticator: authenticator,
    });

    // サービスURLの設定
    cloudantClient.setServiceUrl(process.env.CLOUDANT_URL);

    console.log('✓ Cloudantクライアントを初期化しました');
    return cloudantClient;
  } catch (error) {
    console.error('✗ Cloudantクライアントの初期化に失敗しました:', error.message);
    throw error;
  }
}

/**
 * データベースインスタンスを取得する
 * @returns {Object} データベース操作用のオブジェクト
 */
function getDatabase() {
  if (!cloudantClient) {
    initCloudantClient();
  }

  if (!database) {
    const dbName = process.env.CLOUDANT_DB_NAME || 'todo_quadrant_db';
    
    database = {
      // ドキュメントを挿入または更新
      insert: async (doc) => {
        try {
          const response = await cloudantClient.postDocument({
            db: dbName,
            document: doc,
          });
          return response.result;
        } catch (error) {
          console.error('ドキュメントの挿入に失敗:', error.message);
          throw error;
        }
      },

      // ドキュメントを取得
      get: async (docId) => {
        try {
          const response = await cloudantClient.getDocument({
            db: dbName,
            docId: docId,
          });
          return response.result;
        } catch (error) {
          if (error.status === 404) {
            throw new Error('ドキュメントが見つかりません');
          }
          console.error('ドキュメントの取得に失敗:', error.message);
          throw error;
        }
      },

      // ドキュメントを削除
      destroy: async (docId, rev) => {
        try {
          const response = await cloudantClient.deleteDocument({
            db: dbName,
            docId: docId,
            rev: rev,
          });
          return response.result;
        } catch (error) {
          console.error('ドキュメントの削除に失敗:', error.message);
          throw error;
        }
      },

      // クエリでドキュメントを検索
      find: async (selector) => {
        try {
          const response = await cloudantClient.postFind({
            db: dbName,
            selector: selector.selector || selector,
            sort: selector.sort,
            limit: selector.limit || 1000,
          });
          return {
            docs: response.result.docs,
            bookmark: response.result.bookmark,
          };
        } catch (error) {
          console.error('ドキュメントの検索に失敗:', error.message);
          throw error;
        }
      },

      // 全ドキュメントを取得
      list: async (params = {}) => {
        try {
          const response = await cloudantClient.postAllDocs({
            db: dbName,
            includeDocs: true,
            limit: params.limit || 1000,
          });
          return response.result.rows.map(row => row.doc);
        } catch (error) {
          console.error('ドキュメント一覧の取得に失敗:', error.message);
          throw error;
        }
      },
    };
  }

  return database;
}

/**
 * データベース接続をテストする
 * @returns {Promise<boolean>} 接続成功時true、失敗時false
 */
async function checkConnection() {
  try {
    if (!cloudantClient) {
      initCloudantClient();
    }

    const dbName = process.env.CLOUDANT_DB_NAME || 'todo_quadrant_db';
    
    // データベース情報を取得して接続確認
    await cloudantClient.getDatabaseInformation({
      db: dbName,
    });

    console.log('✓ Cloudantデータベースへの接続を確認しました');
    return true;
  } catch (error) {
    console.error('✗ Cloudantデータベースへの接続に失敗しました:', error.message);
    return false;
  }
}

/**
 * データベースを初期化する
 * データベースが存在しない場合は作成する
 * @returns {Promise<void>}
 */
async function initDatabase() {
  try {
    if (!cloudantClient) {
      initCloudantClient();
    }

    const dbName = process.env.CLOUDANT_DB_NAME || 'todo_quadrant_db';

    // データベースの存在確認
    try {
      await cloudantClient.getDatabaseInformation({
        db: dbName,
      });
      console.log(`✓ データベース "${dbName}" は既に存在します`);
    } catch (error) {
      if (error.status === 404) {
        // データベースが存在しない場合は作成
        console.log(`データベース "${dbName}" を作成しています...`);
        await cloudantClient.putDatabase({
          db: dbName,
        });
        console.log(`✓ データベース "${dbName}" を作成しました`);
      } else {
        throw error;
      }
    }

    // インデックスの作成（検索パフォーマンス向上のため）
    try {
      await cloudantClient.postIndex({
        db: dbName,
        index: {
          fields: ['type', 'quadrant', 'isCompleted', 'createdAt'],
        },
        name: 'todo-quadrant-index',
        type: 'json',
      });
      console.log('✓ インデックスを作成しました');
    } catch (error) {
      // インデックスが既に存在する場合はエラーを無視
      if (error.status !== 409) {
        console.warn('インデックスの作成に失敗しました:', error.message);
      }
    }
  } catch (error) {
    console.error('✗ データベースの初期化に失敗しました:', error.message);
    throw error;
  }
}

module.exports = {
  initCloudantClient,
  getDatabase,
  checkConnection,
  initDatabase,
};

// Made with Bob
