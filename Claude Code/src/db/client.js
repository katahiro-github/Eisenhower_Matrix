/**
 * Cloudant クライアント（シングルトン）
 *
 * @ibm-cloud/cloudant SDK は環境変数から接続情報を自動読み込みする。
 * serviceName: 'CLOUDANT' を指定すると、以下の環境変数が参照される:
 *   - CLOUDANT_URL       : Cloudant インスタンスの URL
 *   - CLOUDANT_APIKEY    : IAM API キー
 *   - CLOUDANT_AUTH_TYPE : 認証タイプ（デフォルト: iam）
 */
'use strict';

const { CloudantV1 } = require('@ibm-cloud/cloudant');

const client = CloudantV1.newInstance({ serviceName: 'CLOUDANT' });

module.exports = client;
