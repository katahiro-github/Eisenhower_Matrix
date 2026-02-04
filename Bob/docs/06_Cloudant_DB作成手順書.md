# Cloudant DB作成手順書
## 4象限TODOリストアプリケーション

### 1. 概要

この手順書では、IBM Cloud Cloudantのデータベースを作成し、アプリケーションから接続するための設定を行う手順を説明します。

### 2. 前提条件

- IBM Cloudアカウントを持っていること
- インターネット接続があること
- Webブラウザが利用可能であること

### 3. IBM Cloud Cloudantインスタンスの作成

#### 3.1 IBM Cloudにログイン

1. Webブラウザで [https://cloud.ibm.com/](https://cloud.ibm.com/) にアクセス
2. IBM Cloudアカウントでログイン

#### 3.2 Cloudantサービスの作成

1. ダッシュボードから「カタログ」をクリック
2. 検索ボックスに「Cloudant」と入力
3. 「Cloudant」サービスを選択

#### 3.3 インスタンスの設定

**地域の選択**:
- 推奨: 東京 (Tokyo) または最寄りの地域を選択
- レイテンシーを最小化するため、アプリケーションサーバーに近い地域を選択

**価格プランの選択**:
- 開発・テスト用: **Lite プラン** (無料)
  - 1GB のストレージ
  - 20回/秒の読み取り
  - 10回/秒の書き込み
- 本番用: **Standard プラン** (従量課金)
  - より高いスループット
  - より大きなストレージ

**サービス名**:
- 例: `todo-quadrant-cloudant`
- 任意の識別しやすい名前を設定

**認証方法**:
- 「IAMとレガシー資格情報の両方を使用」を選択(推奨)

#### 3.4 インスタンスの作成

1. 設定を確認
2. 「作成」ボタンをクリック
3. 数秒でインスタンスが作成される

### 4. データベースの作成

#### 4.1 Cloudantダッシュボードへのアクセス

1. 作成したCloudantインスタンスをクリック
2. 「Cloudantダッシュボードを起動」ボタンをクリック
3. 新しいタブでCloudantダッシュボードが開く

#### 4.2 データベースの作成

1. 左側のメニューから「Databases」をクリック
2. 右上の「Create Database」ボタンをクリック
3. データベース名を入力: `todo_quadrant_db`
4. パーティション設定:
   - 「Non-partitioned」を選択(推奨)
   - パーティション化は高度な機能のため、通常は不要
5. 「Create」ボタンをクリック

#### 4.3 データベースの確認

作成されたデータベースが一覧に表示されることを確認:
- データベース名: `todo_quadrant_db`
- ドキュメント数: 0
- サイズ: 0 B

### 5. 認証情報の取得

#### 5.1 サービス資格情報の作成

1. IBM Cloudのダッシュボードに戻る
2. Cloudantインスタンスのページで「サービス資格情報」タブをクリック
3. 「新規資格情報」ボタンをクリック
4. 資格情報の設定:
   - 名前: `todo-app-credentials`
   - 役割: `Manager` (読み取り・書き込み権限)
5. 「追加」ボタンをクリック

#### 5.2 資格情報の確認

作成された資格情報をクリックして展開し、以下の情報を確認:

```json
{
  "apikey": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "host": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx-bluemix.cloudantnosqldb.appdomain.cloud",
  "iam_apikey_description": "Auto-generated for key ...",
  "iam_apikey_name": "todo-app-credentials",
  "iam_role_crn": "crn:v1:bluemix:public:iam::::serviceRole:Manager",
  "iam_serviceid_crn": "crn:v1:bluemix:public:iam-identity::...",
  "url": "https://xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx-bluemix.cloudantnosqldb.appdomain.cloud",
  "username": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx-bluemix"
}
```

**重要な情報**:
- `url`: CloudantのエンドポイントURL
- `apikey`: API認証キー

### 6. アプリケーションへの設定

#### 6.1 .envファイルの作成

1. プロジェクトのルートディレクトリに`.env`ファイルを作成
2. 以下の内容を記載(値は実際の資格情報に置き換える):

```env
# サーバー設定
PORT=3000
NODE_ENV=development

# IBM Cloud Cloudant設定
CLOUDANT_URL=https://xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx-bluemix.cloudantnosqldb.appdomain.cloud
CLOUDANT_APIKEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLOUDANT_DB_NAME=todo_quadrant_db
```

#### 6.2 .envファイルの保護

**重要**: `.env`ファイルには機密情報が含まれるため、以下を確認:

1. `.gitignore`に`.env`が含まれていることを確認
2. `.env`ファイルをGitにコミットしないこと
3. チームメンバーには`.env.example`を共有し、各自で設定してもらう

### 7. 接続テスト

#### 7.1 Node.jsアプリケーションからの接続確認

アプリケーションを起動して接続をテスト:

```bash
npm start
```

#### 7.2 ヘルスチェックエンドポイントでの確認

ブラウザまたはcurlで以下にアクセス:

```bash
curl http://localhost:3000/health
```

**成功時のレスポンス**:
```json
{
  "status": "healthy",
  "timestamp": "2026-02-04T05:00:00.000Z",
  "services": {
    "api": "up",
    "database": "connected"
  }
}
```

**失敗時のレスポンス**:
```json
{
  "status": "unhealthy",
  "timestamp": "2026-02-04T05:00:00.000Z",
  "services": {
    "api": "up",
    "database": "disconnected"
  },
  "error": "Cloudantへの接続に失敗しました"
}
```

### 8. インデックスの作成(オプション)

パフォーマンス向上のため、検索用インデックスを作成できます。

#### 8.1 Cloudantダッシュボードでの作成

1. Cloudantダッシュボードで`todo_quadrant_db`を開く
2. 「Design Documents」タブをクリック
3. 「New Doc」→「New Index」を選択
4. 以下のインデックス定義を入力:

```json
{
  "index": {
    "fields": [
      "type",
      "quadrant",
      "isCompleted",
      "createdAt"
    ]
  },
  "name": "todo-quadrant-index",
  "type": "json"
}
```

5. 「Create Index」をクリック

#### 8.2 コマンドラインでの作成(代替方法)

Node.jsアプリケーション内で以下のコードを実行:

```javascript
const { CloudantV1 } = require('@ibm-cloud/cloudant');

async function createIndex() {
  const client = CloudantV1.newInstance({
    url: process.env.CLOUDANT_URL,
    apikey: process.env.CLOUDANT_APIKEY
  });

  const indexDef = {
    index: {
      fields: ['type', 'quadrant', 'isCompleted', 'createdAt']
    },
    name: 'todo-quadrant-index',
    type: 'json'
  };

  await client.postIndex({
    db: process.env.CLOUDANT_DB_NAME,
    index: indexDef.index,
    name: indexDef.name,
    type: indexDef.type
  });

  console.log('Index created successfully');
}
```

### 9. サンプルデータの投入(オプション)

#### 9.1 Cloudantダッシュボードでの投入

1. `todo_quadrant_db`を開く
2. 「Create Document」をクリック
3. 以下のJSONを入力:

```json
{
  "type": "todo",
  "title": "サンプルタスク1",
  "description": "これはサンプルのタスクです",
  "quadrant": 1,
  "isCompleted": false,
  "createdAt": "2026-02-04T01:00:00.000Z",
  "updatedAt": "2026-02-04T01:00:00.000Z"
}
```

4. 「Create Document」をクリック

#### 9.2 APIを使用した投入

アプリケーションのAPIエンドポイントを使用:

```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{
    "title": "サンプルタスク1",
    "description": "これはサンプルのタスクです",
    "quadrant": 1
  }'
```

### 10. トラブルシューティング

#### 10.1 接続エラー

**症状**: `database: disconnected`

**原因と対処**:
1. **URLが正しいか確認**
   - `.env`ファイルの`CLOUDANT_URL`を確認
   - `https://`で始まっていることを確認

2. **APIキーが正しいか確認**
   - `.env`ファイルの`CLOUDANT_APIKEY`を確認
   - IBM Cloudの資格情報と一致しているか確認

3. **ネットワーク接続を確認**
   - インターネット接続があるか確認
   - ファイアウォールでブロックされていないか確認

#### 10.2 認証エラー

**症状**: `401 Unauthorized`

**原因と対処**:
1. APIキーの権限を確認
   - IBM Cloudで資格情報の役割が`Manager`または`Writer`であることを確認

2. APIキーの有効性を確認
   - 資格情報が削除されていないか確認
   - 新しい資格情報を作成して試す

#### 10.3 データベースが見つからない

**症状**: `404 Not Found`

**原因と対処**:
1. データベース名を確認
   - `.env`ファイルの`CLOUDANT_DB_NAME`が`todo_quadrant_db`であることを確認

2. データベースが存在するか確認
   - Cloudantダッシュボードでデータベース一覧を確認
   - 存在しない場合は手順4に従って作成

### 11. バックアップとリストア

#### 11.1 バックアップの作成

**方法1: Cloudantの自動バックアップ**
- IBM Cloud Cloudantは自動的にバックアップを作成
- 過去7日間のデータを復元可能

**方法2: couchbackupツールの使用**

```bash
# couchbackupのインストール
npm install -g @cloudant/couchbackup

# バックアップの作成
couchbackup --url $CLOUDANT_URL --db todo_quadrant_db > backup.txt

# バックアップの確認
ls -lh backup.txt
```

#### 11.2 リストアの実行

```bash
# バックアップからリストア
cat backup.txt | couchrestore --url $CLOUDANT_URL --db todo_quadrant_db_restored
```

### 12. セキュリティのベストプラクティス

#### 12.1 認証情報の管理

- ✅ `.env`ファイルで管理
- ✅ `.gitignore`に`.env`を追加
- ✅ 本番環境では環境変数を使用
- ❌ コードに直接記述しない
- ❌ Gitにコミットしない

#### 12.2 アクセス制御

- 必要最小限の権限を付与
- 開発環境と本番環境で異なる資格情報を使用
- 定期的にAPIキーをローテーション

#### 12.3 ネットワークセキュリティ

- HTTPS接続を使用(CloudantはデフォルトでHTTPS)
- 可能であればIP制限を設定
- VPNやプライベートエンドポイントの使用を検討

### 13. モニタリング

#### 13.1 IBM Cloudでのモニタリング

1. Cloudantインスタンスのページで「モニタリング」タブをクリック
2. 以下のメトリクスを確認:
   - リクエスト数
   - レスポンスタイム
   - エラー率
   - ストレージ使用量

#### 13.2 アラートの設定

1. 「アラート」タブをクリック
2. 閾値を設定:
   - ストレージ使用量が80%を超えた場合
   - エラー率が5%を超えた場合
3. 通知先のメールアドレスを設定

### 14. コスト管理

#### 14.1 Liteプランの制限

- ストレージ: 1GB
- 読み取り: 20回/秒
- 書き込み: 10回/秒

**制限を超えた場合**:
- リクエストが拒否される
- Standardプランへのアップグレードを検討

#### 14.2 コストの確認

1. IBM Cloudダッシュボードで「請求と使用量」をクリック
2. Cloudantの使用量を確認
3. 予算アラートを設定

### 15. まとめ

この手順書に従って、以下が完了しました:

- ✅ IBM Cloud Cloudantインスタンスの作成
- ✅ データベース`todo_quadrant_db`の作成
- ✅ 認証情報の取得と設定
- ✅ アプリケーションからの接続確認
- ✅ (オプション) インデックスの作成
- ✅ (オプション) サンプルデータの投入

これで、4象限TODOリストアプリケーションがCloudantデータベースを使用する準備が整いました。

### 16. 参考リンク

- [IBM Cloud Cloudant公式ドキュメント](https://cloud.ibm.com/docs/Cloudant)
- [Cloudant Node.js SDK](https://github.com/IBM/cloudant-node-sdk)
- [CouchDB公式ドキュメント](https://docs.couchdb.org/)

---

**作成日**: 2026-02-04  
**バージョン**: 1.0  
**作成者**: アプリケーションエンジニア