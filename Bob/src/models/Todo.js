/**
 * TODOデータモデル
 * TODOタスクのデータ構造とバリデーションを定義する
 */

class Todo {
  /**
   * Todoインスタンスを作成
   * @param {Object} data - TODOデータ
   * @param {string} data.title - タスクタイトル
   * @param {string} data.description - タスク説明
   * @param {number} data.quadrant - 象限番号（1-4）
   * @param {boolean} data.isCompleted - 完了フラグ
   */
  constructor(data = {}) {
    this._id = data._id || undefined;
    this._rev = data._rev || undefined;
    this.type = 'todo';
    this.title = data.title || '';
    this.description = data.description || '';
    this.quadrant = data.quadrant || 1;
    this.isCompleted = data.isCompleted !== undefined ? data.isCompleted : false;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  /**
   * データのバリデーションを行う
   * @throws {Error} バリデーションエラー
   * @returns {Object} バリデーション結果
   */
  validate() {
    const errors = {};

    // タイトルのバリデーション
    if (!this.title || this.title.trim().length === 0) {
      errors.title = 'タイトルは必須です';
    } else if (this.title.length > 200) {
      errors.title = 'タイトルは200文字以内で入力してください';
    }

    // 説明のバリデーション
    if (this.description && this.description.length > 2000) {
      errors.description = '説明は2000文字以内で入力してください';
    }

    // 象限のバリデーション
    if (![1, 2, 3, 4].includes(this.quadrant)) {
      errors.quadrant = '象限は1-4の数値である必要があります';
    }

    // 完了フラグのバリデーション
    if (typeof this.isCompleted !== 'boolean') {
      errors.isCompleted = '完了フラグはtrue/falseである必要があります';
    }

    // エラーがある場合は例外をスロー
    if (Object.keys(errors).length > 0) {
      const error = new Error('バリデーションエラー');
      error.validationErrors = errors;
      throw error;
    }

    return { valid: true };
  }

  /**
   * JSON形式に変換する
   * @returns {Object} JSON形式のTODOデータ
   */
  toJSON() {
    const json = {
      type: this.type,
      title: this.title.trim(),
      description: this.description.trim(),
      quadrant: this.quadrant,
      isCompleted: this.isCompleted,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };

    // _idと_revが存在する場合のみ含める
    if (this._id) {
      json._id = this._id;
    }
    if (this._rev) {
      json._rev = this._rev;
    }

    return json;
  }

  /**
   * Cloudantドキュメントから Todoインスタンスを作成
   * @param {Object} doc - Cloudantドキュメント
   * @returns {Todo} Todoインスタンス
   */
  static fromCloudant(doc) {
    return new Todo({
      _id: doc._id,
      _rev: doc._rev,
      title: doc.title,
      description: doc.description,
      quadrant: doc.quadrant,
      isCompleted: doc.isCompleted,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  /**
   * 象限の説明を取得
   * @param {number} quadrant - 象限番号
   * @returns {Object} 象限の情報
   */
  static getQuadrantInfo(quadrant) {
    const quadrants = {
      1: {
        name: '第1象限',
        description: '重要かつ緊急',
        importance: '高',
        urgency: '高',
      },
      2: {
        name: '第2象限',
        description: '重要だが緊急でない',
        importance: '高',
        urgency: '低',
      },
      3: {
        name: '第3象限',
        description: '重要でないが緊急',
        importance: '低',
        urgency: '高',
      },
      4: {
        name: '第4象限',
        description: '重要でも緊急でもない',
        importance: '低',
        urgency: '低',
      },
    };

    return quadrants[quadrant] || null;
  }

  /**
   * 更新日時を現在時刻に設定
   */
  touch() {
    this.updatedAt = new Date().toISOString();
  }

  /**
   * タスクを完了状態にする
   */
  complete() {
    this.isCompleted = true;
    this.touch();
  }

  /**
   * タスクを未完了状態にする
   */
  uncomplete() {
    this.isCompleted = false;
    this.touch();
  }

  /**
   * 象限を変更する
   * @param {number} newQuadrant - 新しい象限番号
   */
  moveToQuadrant(newQuadrant) {
    if (![1, 2, 3, 4].includes(newQuadrant)) {
      throw new Error('象限は1-4の数値である必要があります');
    }
    this.quadrant = newQuadrant;
    this.touch();
  }
}

module.exports = Todo;

// Made with Bob
