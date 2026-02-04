# UI/UX設計書
## 4象限TODOリストアプリケーション

### 1. UI/UX概要

#### 1.1 デザインコンセプト
- **シンプル**: 直感的で分かりやすいインターフェース
- **視覚的**: 4象限を明確に区別できるレイアウト
- **効率的**: 最小限の操作でタスク管理が可能
- **レスポンシブ**: デスクトップとタブレットに対応

#### 1.2 カラースキーム

| 象限 | 背景色 | 説明 |
|------|--------|------|
| 第1象限 | #ffebee (薄い赤) | 重要かつ緊急 - 注意を引く色 |
| 第2象限 | #e3f2fd (薄い青) | 重要だが緊急でない - 落ち着いた色 |
| 第3象限 | #fff3e0 (薄いオレンジ) | 重要でないが緊急 - 警告色 |
| 第4象限 | #f1f8e9 (薄い緑) | 重要でも緊急でもない - 穏やかな色 |

**共通カラー**:
- プライマリ: #1976d2 (青)
- セカンダリ: #424242 (グレー)
- 成功: #4caf50 (緑)
- 警告: #ff9800 (オレンジ)
- エラー: #f44336 (赤)
- テキスト: #212121 (濃いグレー)
- 背景: #ffffff (白)

### 2. 画面構成

#### 2.1 全体レイアウト

```
┌─────────────────────────────────────────────────────┐
│                    ヘッダー                          │
│  4象限TODOリスト                    [+ 新規タスク]   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────┬──────────────────┐           │
│  │   第1象限        │   第2象限        │           │
│  │ 重要かつ緊急      │ 重要だが緊急でない│           │
│  │                  │                  │           │
│  │  [タスク1]       │  [タスク3]       │           │
│  │  [タスク2]       │  [タスク4]       │           │
│  │                  │                  │           │
│  ├──────────────────┼──────────────────┤           │
│  │   第3象限        │   第4象限        │           │
│  │ 重要でないが緊急  │ 重要でも緊急でもない│         │
│  │                  │                  │           │
│  │  [タスク5]       │  [タスク7]       │           │
│  │  [タスク6]       │  [タスク8]       │           │
│  │                  │                  │           │
│  └──────────────────┴──────────────────┘           │
│                                                     │
└─────────────────────────────────────────────────────┘
```

#### 2.2 ヘッダー部分

**要素**:
- アプリケーションタイトル: "4象限TODOリスト"
- 新規タスク追加ボタン: "+ 新規タスク"

**スタイル**:
```css
header {
  background: #1976d2;
  color: white;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

#### 2.3 4象限グリッド

**レイアウト**:
- 2x2のグリッドレイアウト
- 各象限は等しいサイズ
- 象限間に明確な境界線

**スタイル**:
```css
.quadrant-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 2px;
  height: calc(100vh - 80px);
  background: #e0e0e0;
}
```

#### 2.4 象限カード

**要素**:
- 象限タイトル
- 象限の説明
- タスクリスト
- ドロップゾーン

**構造**:
```
┌─────────────────────────┐
│ 第1象限                  │
│ 重要かつ緊急              │
├─────────────────────────┤
│                         │
│ □ タスクタイトル         │
│   タスクの説明...        │
│   [編集] [削除]         │
│                         │
│ □ タスクタイトル2        │
│   タスクの説明...        │
│   [編集] [削除]         │
│                         │
└─────────────────────────┘
```

### 3. コンポーネント設計

#### 3.1 タスクカード

**表示内容**:
- チェックボックス(完了/未完了)
- タスクタイトル
- タスクの説明(省略表示)
- 編集ボタン
- 削除ボタン

**状態**:
- 通常状態
- ホバー状態(背景色変更)
- ドラッグ中状態(半透明)
- 完了状態(打ち消し線)

**HTML構造**:
```html
<div class="task-card" draggable="true">
  <div class="task-header">
    <input type="checkbox" class="task-checkbox">
    <h3 class="task-title">タスクタイトル</h3>
  </div>
  <p class="task-description">タスクの説明...</p>
  <div class="task-actions">
    <button class="btn-edit">編集</button>
    <button class="btn-delete">削除</button>
  </div>
</div>
```

**スタイル**:
```css
.task-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  cursor: move;
  transition: all 0.3s;
}

.task-card:hover {
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
  transform: translateY(-2px);
}

.task-card.completed {
  opacity: 0.6;
}

.task-card.completed .task-title {
  text-decoration: line-through;
}
```

#### 3.2 新規タスク作成モーダル

**表示内容**:
- タイトル入力フィールド
- 説明入力フィールド(テキストエリア)
- 象限選択(ラジオボタン)
- 保存ボタン
- キャンセルボタン

**HTML構造**:
```html
<div class="modal" id="taskModal">
  <div class="modal-content">
    <h2>新規タスク作成</h2>
    <form id="taskForm">
      <div class="form-group">
        <label>タイトル *</label>
        <input type="text" id="taskTitle" required>
      </div>
      <div class="form-group">
        <label>説明</label>
        <textarea id="taskDescription" rows="4"></textarea>
      </div>
      <div class="form-group">
        <label>象限 *</label>
        <div class="quadrant-selector">
          <label>
            <input type="radio" name="quadrant" value="1" required>
            第1象限 (重要かつ緊急)
          </label>
          <label>
            <input type="radio" name="quadrant" value="2">
            第2象限 (重要だが緊急でない)
          </label>
          <label>
            <input type="radio" name="quadrant" value="3">
            第3象限 (重要でないが緊急)
          </label>
          <label>
            <input type="radio" name="quadrant" value="4">
            第4象限 (重要でも緊急でもない)
          </label>
        </div>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn-primary">保存</button>
        <button type="button" class="btn-secondary" onclick="closeModal()">
          キャンセル
        </button>
      </div>
    </form>
  </div>
</div>
```

#### 3.3 編集モーダル

新規作成モーダルと同じ構造だが、以下の違いがある:
- タイトルが"タスク編集"
- フォームに既存の値が入力済み
- 完了状態のチェックボックスを追加

#### 3.4 削除確認ダイアログ

**表示内容**:
- 確認メッセージ
- タスクタイトルの表示
- 削除ボタン
- キャンセルボタン

**HTML構造**:
```html
<div class="modal" id="deleteModal">
  <div class="modal-content modal-small">
    <h2>タスクの削除</h2>
    <p>以下のタスクを削除してもよろしいですか?</p>
    <p class="task-title-preview"></p>
    <div class="form-actions">
      <button class="btn-danger" onclick="confirmDelete()">削除</button>
      <button class="btn-secondary" onclick="closeDeleteModal()">
        キャンセル
      </button>
    </div>
  </div>
</div>
```

### 4. インタラクション設計

#### 4.1 タスクの作成

**フロー**:
1. ユーザーが"+ 新規タスク"ボタンをクリック
2. モーダルが表示される
3. ユーザーがフォームに入力
4. "保存"ボタンをクリック
5. バリデーション実行
6. APIリクエスト送信
7. 成功時: モーダルを閉じ、該当象限にタスクを追加
8. エラー時: エラーメッセージを表示

**バリデーション**:
- タイトルが空でないこと
- タイトルが200文字以内
- 説明が2000文字以内
- 象限が選択されていること

#### 4.2 タスクの編集

**フロー**:
1. ユーザーがタスクカードの"編集"ボタンをクリック
2. 編集モーダルが表示される(既存値が入力済み)
3. ユーザーが内容を変更
4. "保存"ボタンをクリック
5. バリデーション実行
6. APIリクエスト送信
7. 成功時: モーダルを閉じ、タスクカードを更新
8. エラー時: エラーメッセージを表示

#### 4.3 タスクの削除

**フロー**:
1. ユーザーがタスクカードの"削除"ボタンをクリック
2. 削除確認ダイアログが表示される
3. ユーザーが"削除"ボタンをクリック
4. APIリクエスト送信
5. 成功時: ダイアログを閉じ、タスクカードを削除
6. エラー時: エラーメッセージを表示

#### 4.4 タスクの完了/未完了切り替え

**フロー**:
1. ユーザーがチェックボックスをクリック
2. 即座にUIを更新(打ち消し線、透明度変更)
3. APIリクエスト送信
4. エラー時: UIを元に戻し、エラーメッセージを表示

#### 4.5 ドラッグ&ドロップ

**フロー**:
1. ユーザーがタスクカードをドラッグ開始
2. タスクカードが半透明になる
3. ドロップ可能な象限がハイライトされる
4. ユーザーが別の象限にドロップ
5. タスクカードが移動
6. APIリクエスト送信(象限の更新)
7. エラー時: タスクを元の位置に戻し、エラーメッセージを表示

**ドラッグ中の視覚効果**:
```css
.task-card.dragging {
  opacity: 0.5;
  cursor: grabbing;
}

.quadrant.drag-over {
  background: rgba(25, 118, 210, 0.1);
  border: 2px dashed #1976d2;
}
```

### 5. レスポンシブデザイン

#### 5.1 デスクトップ(1024px以上)
- 2x2グリッドレイアウト
- 各象限が画面の1/4を占める

#### 5.2 タブレット(768px - 1023px)
- 2x2グリッドレイアウト(縮小版)
- フォントサイズを調整

#### 5.3 モバイル(767px以下)
- 1列レイアウトに変更
- 各象限を縦に並べる
- ドラッグ&ドロップを無効化
- 象限選択ボタンで移動

```css
@media (max-width: 767px) {
  .quadrant-grid {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
  }
  
  .task-card {
    cursor: default;
  }
  
  .task-card[draggable] {
    draggable: false;
  }
}
```

### 6. アクセシビリティ

#### 6.1 キーボード操作
- Tab: フォーカス移動
- Enter: ボタンのクリック、フォームの送信
- Escape: モーダルを閉じる
- Space: チェックボックスの切り替え

#### 6.2 スクリーンリーダー対応
- 適切なARIA属性の使用
- セマンティックなHTML要素の使用
- 画像には代替テキストを設定

```html
<button aria-label="新規タスクを作成">+ 新規タスク</button>
<div role="region" aria-label="第1象限: 重要かつ緊急">
  <!-- タスクリスト -->
</div>
```

#### 6.3 色覚異常への配慮
- 色だけに依存しない情報伝達
- 十分なコントラスト比(WCAG AA基準)
- アイコンやテキストラベルの併用

### 7. フィードバックとエラー表示

#### 7.1 成功メッセージ
```html
<div class="toast toast-success">
  ✓ タスクを作成しました
</div>
```

#### 7.2 エラーメッセージ
```html
<div class="toast toast-error">
  ✗ タスクの作成に失敗しました
</div>
```

#### 7.3 ローディング表示
```html
<div class="loading-overlay">
  <div class="spinner"></div>
  <p>読み込み中...</p>
</div>
```

### 8. アニメーション

#### 8.1 タスクカードの追加
- フェードイン + スライドダウン
- 所要時間: 0.3秒

#### 8.2 タスクカードの削除
- フェードアウト + スライドアップ
- 所要時間: 0.3秒

#### 8.3 モーダルの表示/非表示
- フェードイン/アウト + スケール
- 所要時間: 0.2秒

```css
@keyframes fadeInSlideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.task-card.new {
  animation: fadeInSlideDown 0.3s ease-out;
}
```

### 9. パフォーマンス最適化

- 画像の遅延読み込み(必要に応じて)
- CSSアニメーションの使用(JavaScriptアニメーションより高速)
- 仮想スクロール(タスクが多い場合)
- デバウンス処理(検索機能実装時)

### 10. ブラウザ互換性

**対応ブラウザ**:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**非対応機能のフォールバック**:
- Drag and Drop API非対応時: ボタンで移動
- CSS Grid非対応時: Flexboxで代替

---

**作成日**: 2026-02-04  
**バージョン**: 1.0  
**作成者**: アプリケーションエンジニア