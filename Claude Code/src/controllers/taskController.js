/**
 * タスクコントローラ
 *
 * HTTP リクエストの受付・レスポンス生成を担当する。
 * ビジネスロジックは taskService に委譲する。
 */
'use strict';

const taskService = require('../services/taskService');

/**
 * GET /api/tasks
 * 全タスク取得（クエリパラメータでフィルタ可能）
 */
async function listTasks(req, res, next) {
  try {
    const filters = {};
    if (req.query.quadrant) filters.quadrant = req.query.quadrant;
    if (req.query.completed !== undefined) filters.completed = req.query.completed;

    const tasks = await taskService.getAllTasks(filters);
    res.json({ success: true, data: tasks, count: tasks.length });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/tasks/:id
 * タスク単体取得
 */
async function getTask(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.params.id);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/tasks
 * タスク新規作成
 */
async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/tasks/:id
 * タスク全体更新
 */
async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(req.params.id, req.body);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/tasks/:id/quadrant
 * タスクの象限変更（ドラッグ&ドロップ用）
 */
async function moveTask(req, res, next) {
  try {
    const task = await taskService.moveTask(req.params.id, req.body);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/tasks/:id/complete
 * タスクの完了状態トグル
 */
async function toggleComplete(req, res, next) {
  try {
    const task = await taskService.toggleComplete(req.params.id, req.body);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/tasks/:id
 * タスク削除
 */
async function deleteTask(req, res, next) {
  try {
    await taskService.deleteTask(req.params.id, req.query.rev);
    res.json({ success: true, message: 'タスクを削除しました' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  moveTask,
  toggleComplete,
  deleteTask,
};
