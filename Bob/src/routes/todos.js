/**
 * TODOルート
 * TODO関連のAPIエンドポイントを定義する
 */

const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');
const { validateTodo, validateId, validateQuery } = require('../middleware/validator');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * GET /api/todos
 * 全タスクを取得
 * クエリパラメータ:
 *   - quadrant: 象限でフィルタリング (1-4)
 *   - completed: 完了状態でフィルタリング (true/false)
 */
router.get(
  '/',
  validateQuery,
  asyncHandler(todoController.getAllTodos)
);

/**
 * GET /api/todos/:id
 * 特定のタスクを取得
 */
router.get(
  '/:id',
  validateId,
  asyncHandler(todoController.getTodoById)
);

/**
 * POST /api/todos
 * タスクを作成
 * リクエストボディ:
 *   - title: タスクタイトル (必須)
 *   - description: タスク説明 (任意)
 *   - quadrant: 象限番号 (必須, 1-4)
 */
router.post(
  '/',
  validateTodo,
  asyncHandler(todoController.createTodo)
);

/**
 * PUT /api/todos/:id
 * タスクを更新
 * リクエストボディ:
 *   - title: タスクタイトル (任意)
 *   - description: タスク説明 (任意)
 *   - quadrant: 象限番号 (任意, 1-4)
 *   - isCompleted: 完了フラグ (任意, true/false)
 */
router.put(
  '/:id',
  validateId,
  validateTodo,
  asyncHandler(todoController.updateTodo)
);

/**
 * DELETE /api/todos/:id
 * タスクを削除
 */
router.delete(
  '/:id',
  validateId,
  asyncHandler(todoController.deleteTodo)
);

module.exports = router;

// Made with Bob
