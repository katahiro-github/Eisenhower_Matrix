/**
 * タスク API ルーティング定義
 *
 * /api/tasks 配下のエンドポイントを定義する。
 * 各ルートにはバリデーションミドルウェアを適用する。
 */
'use strict';

const { Router } = require('express');
const controller = require('../controllers/taskController');
const {
  createTaskRules,
  updateTaskRules,
  moveTaskRules,
  completeTaskRules,
} = require('../middleware/validators');

const router = Router();

// GET    /api/tasks          - 全タスク取得
router.get('/', controller.listTasks);

// GET    /api/tasks/:id      - タスク単体取得
router.get('/:id', controller.getTask);

// POST   /api/tasks          - タスク新規作成
router.post('/', createTaskRules, controller.createTask);

// PUT    /api/tasks/:id      - タスク全体更新
router.put('/:id', updateTaskRules, controller.updateTask);

// PATCH  /api/tasks/:id/quadrant  - 象限移動
router.patch('/:id/quadrant', moveTaskRules, controller.moveTask);

// PATCH  /api/tasks/:id/complete  - 完了トグル
router.patch('/:id/complete', completeTaskRules, controller.toggleComplete);

// DELETE /api/tasks/:id      - タスク削除
router.delete('/:id', controller.deleteTask);

module.exports = router;
