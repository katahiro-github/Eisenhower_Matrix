/**
 * 入力バリデーションミドルウェア
 *
 * express-validator を使用して、リクエストボディのバリデーションルールを定義する。
 * 各ルートで使用するバリデーションチェーンをエクスポートする。
 */
'use strict';

const { body, validationResult } = require('express-validator');

/**
 * バリデーション結果をチェックし、エラーがあれば 400 レスポンスを返すミドルウェア
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details,
    });
  }
  next();
}

/**
 * タスク作成時のバリデーションルール
 */
const createTaskRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('タイトルは必須です')
    .isLength({ max: 200 })
    .withMessage('タイトルは200文字以内で入力してください'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('説明は2000文字以内で入力してください'),
  body('isImportant')
    .isBoolean()
    .withMessage('isImportant は boolean で指定してください'),
  body('isUrgent')
    .isBoolean()
    .withMessage('isUrgent は boolean で指定してください'),
  handleValidationErrors,
];

/**
 * タスク更新時のバリデーションルール
 */
const updateTaskRules = [
  body('_rev')
    .notEmpty()
    .withMessage('_rev は必須です'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('タイトルは必須です')
    .isLength({ max: 200 })
    .withMessage('タイトルは200文字以内で入力してください'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('説明は2000文字以内で入力してください'),
  body('isImportant')
    .isBoolean()
    .withMessage('isImportant は boolean で指定してください'),
  body('isUrgent')
    .isBoolean()
    .withMessage('isUrgent は boolean で指定してください'),
  handleValidationErrors,
];

/**
 * 象限移動時のバリデーションルール
 */
const moveTaskRules = [
  body('_rev')
    .notEmpty()
    .withMessage('_rev は必須です'),
  body('isImportant')
    .isBoolean()
    .withMessage('isImportant は boolean で指定してください'),
  body('isUrgent')
    .isBoolean()
    .withMessage('isUrgent は boolean で指定してください'),
  handleValidationErrors,
];

/**
 * 完了トグル時のバリデーションルール
 */
const completeTaskRules = [
  body('_rev')
    .notEmpty()
    .withMessage('_rev は必須です'),
  body('completed')
    .isBoolean()
    .withMessage('completed は boolean で指定してください'),
  handleValidationErrors,
];

module.exports = {
  createTaskRules,
  updateTaskRules,
  moveTaskRules,
  completeTaskRules,
};
