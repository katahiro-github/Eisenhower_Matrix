/**
 * バリデーションミドルウェア
 * リクエストデータのバリデーションを行う
 */

const Todo = require('../models/Todo');

/**
 * TODOデータのバリデーション
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 * @param {Function} next - 次のミドルウェアへ
 */
function validateTodo(req, res, next) {
  try {
    const { title, description, quadrant, isCompleted } = req.body;

    // 空のリクエストボディチェック
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        error: {
          message: 'リクエストボディが空です',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    // 更新データの準備
    const todoData = {};
    
    if (title !== undefined) todoData.title = title;
    if (description !== undefined) todoData.description = description;
    if (quadrant !== undefined) todoData.quadrant = quadrant;
    if (isCompleted !== undefined) todoData.isCompleted = isCompleted;

    // 新規作成時はタイトルと象限が必須
    if (req.method === 'POST') {
      if (!title) {
        return res.status(400).json({
          error: {
            message: '入力値が不正です',
            code: 'VALIDATION_ERROR',
            details: {
              title: 'タイトルは必須です',
            },
          },
        });
      }
      if (quadrant === undefined) {
        return res.status(400).json({
          error: {
            message: '入力値が不正です',
            code: 'VALIDATION_ERROR',
            details: {
              quadrant: '象限は必須です',
            },
          },
        });
      }

      // 新規作成時のみ完全なバリデーションを実行
      const todo = new Todo(todoData);
      todo.validate();
    } else {
      // 更新時は個別フィールドのバリデーションのみ
      const errors = {};

      // タイトルが指定されている場合のみバリデーション
      if (title !== undefined) {
        if (!title || title.trim().length === 0) {
          errors.title = 'タイトルは必須です';
        } else if (title.length > 200) {
          errors.title = 'タイトルは200文字以内で入力してください';
        }
      }

      // 説明が指定されている場合のみバリデーション
      if (description !== undefined && description.length > 2000) {
        errors.description = '説明は2000文字以内で入力してください';
      }

      // 象限が指定されている場合のみバリデーション
      if (quadrant !== undefined && ![1, 2, 3, 4].includes(quadrant)) {
        errors.quadrant = '象限は1-4の数値である必要があります';
      }

      // 完了フラグが指定されている場合のみバリデーション
      if (isCompleted !== undefined && typeof isCompleted !== 'boolean') {
        errors.isCompleted = '完了フラグはtrue/falseである必要があります';
      }

      // エラーがある場合は返す
      if (Object.keys(errors).length > 0) {
        return res.status(400).json({
          error: {
            message: '入力値が不正です',
            code: 'VALIDATION_ERROR',
            details: errors,
          },
        });
      }
    }

    // バリデーション成功時、検証済みデータをリクエストに追加
    req.validatedData = todoData;
    next();
  } catch (error) {
    // バリデーションエラー
    if (error.validationErrors) {
      return res.status(400).json({
        error: {
          message: '入力値が不正です',
          code: 'VALIDATION_ERROR',
          details: error.validationErrors,
        },
      });
    }

    // その他のエラー
    console.error('バリデーションエラー:', error);
    return res.status(500).json({
      error: {
        message: 'バリデーション処理中にエラーが発生しました',
        code: 'INTERNAL_ERROR',
      },
    });
  }
}

/**
 * IDパラメータのバリデーション
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 * @param {Function} next - 次のミドルウェアへ
 */
function validateId(req, res, next) {
  const { id } = req.params;

  if (!id || id.trim().length === 0) {
    return res.status(400).json({
      error: {
        message: 'IDが指定されていません',
        code: 'VALIDATION_ERROR',
      },
    });
  }

  next();
}

/**
 * クエリパラメータのバリデーション
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 * @param {Function} next - 次のミドルウェアへ
 */
function validateQuery(req, res, next) {
  const { quadrant, completed } = req.query;

  // 象限パラメータのバリデーション
  if (quadrant !== undefined) {
    const quadrantNum = parseInt(quadrant, 10);
    if (isNaN(quadrantNum) || ![1, 2, 3, 4].includes(quadrantNum)) {
      return res.status(400).json({
        error: {
          message: 'クエリパラメータが不正です',
          code: 'VALIDATION_ERROR',
          details: {
            quadrant: '象限は1-4の数値である必要があります',
          },
        },
      });
    }
    req.query.quadrant = quadrantNum;
  }

  // 完了フラグパラメータのバリデーション
  if (completed !== undefined) {
    if (completed !== 'true' && completed !== 'false') {
      return res.status(400).json({
        error: {
          message: 'クエリパラメータが不正です',
          code: 'VALIDATION_ERROR',
          details: {
            completed: '完了フラグはtrue/falseである必要があります',
          },
        },
      });
    }
    req.query.completed = completed === 'true';
  }

  next();
}

module.exports = {
  validateTodo,
  validateId,
  validateQuery,
};

// Made with Bob
