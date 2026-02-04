/**
 * タスクサービス
 *
 * タスクの CRUD 操作に関するビジネスロジックを提供する。
 * Cloudant への問い合わせは全てこのモジュールを経由する。
 */
'use strict';

const { v4: uuidv4 } = require('uuid');
const client = require('../db/client');
const config = require('../config');

const DB_NAME = config.cloudant.dbName;

/**
 * isImportant / isUrgent の boolean 値から象限番号を算出する。
 *
 * | 象限 | isImportant | isUrgent |
 * |------|-------------|----------|
 * |  1   | true        | true     |
 * |  2   | true        | false    |
 * |  3   | false       | true     |
 * |  4   | false       | false    |
 *
 * @param {boolean} isImportant
 * @param {boolean} isUrgent
 * @returns {number} 1〜4
 */
function computeQuadrant(isImportant, isUrgent) {
  if (isImportant && isUrgent) return 1;
  if (isImportant && !isUrgent) return 2;
  if (!isImportant && isUrgent) return 3;
  return 4;
}

/**
 * 全タスクを取得する（フィルタ条件付き）
 *
 * @param {Object} filters
 * @param {number} [filters.quadrant] - 象限番号（1〜4）
 * @param {string} [filters.completed] - "true" | "false"
 * @returns {Promise<Array>} タスクドキュメントの配列
 */
async function getAllTasks(filters = {}) {
  const selector = { type: { $eq: 'task' } };

  if (filters.quadrant) {
    selector.quadrant = { $eq: Number(filters.quadrant) };
  }
  if (filters.completed !== undefined) {
    selector.completed = { $eq: filters.completed === 'true' };
  }

  const result = await client.postFind({
    db: DB_NAME,
    selector,
    sort: [{ quadrant: 'asc' }, { displayOrder: 'asc' }],
    limit: 200,
  });

  return result.result.docs;
}

/**
 * タスクを1件取得する
 *
 * @param {string} id - タスクの _id
 * @returns {Promise<Object>} タスクドキュメント
 * @throws 404 エラー（存在しない場合）
 */
async function getTaskById(id) {
  try {
    const result = await client.getDocument({ db: DB_NAME, docId: id });
    return result.result;
  } catch (err) {
    if (err.status === 404) {
      const error = new Error('タスクが見つかりません');
      error.statusCode = 404;
      error.code = 'TASK_NOT_FOUND';
      throw error;
    }
    throw err;
  }
}

/**
 * タスクを新規作成する
 *
 * @param {Object} data
 * @param {string} data.title - タスクタイトル
 * @param {string} [data.description] - タスク説明
 * @param {boolean} data.isImportant
 * @param {boolean} data.isUrgent
 * @returns {Promise<Object>} 作成されたタスクドキュメント
 */
async function createTask(data) {
  const now = new Date().toISOString();
  const isImportant = Boolean(data.isImportant);
  const isUrgent = Boolean(data.isUrgent);

  const doc = {
    _id: `task_${uuidv4()}`,
    type: 'task',
    title: data.title.trim(),
    description: (data.description || '').trim(),
    isImportant,
    isUrgent,
    quadrant: computeQuadrant(isImportant, isUrgent),
    completed: false,
    displayOrder: Date.now(),
    createdAt: now,
    updatedAt: now,
  };

  const result = await client.postDocument({
    db: DB_NAME,
    document: doc,
  });

  return { ...doc, _rev: result.result.rev };
}

/**
 * タスクを全体更新する
 *
 * @param {string} id - タスクの _id
 * @param {Object} data
 * @param {string} data._rev - ドキュメントリビジョン
 * @param {string} data.title
 * @param {string} [data.description]
 * @param {boolean} data.isImportant
 * @param {boolean} data.isUrgent
 * @returns {Promise<Object>} 更新後のタスクドキュメント
 */
async function updateTask(id, data) {
  const existing = await getTaskById(id);
  const isImportant = Boolean(data.isImportant);
  const isUrgent = Boolean(data.isUrgent);

  const updatedDoc = {
    ...existing,
    _rev: data._rev,
    title: data.title.trim(),
    description: (data.description || '').trim(),
    isImportant,
    isUrgent,
    quadrant: computeQuadrant(isImportant, isUrgent),
    updatedAt: new Date().toISOString(),
  };

  try {
    const result = await client.putDocument({
      db: DB_NAME,
      docId: id,
      document: updatedDoc,
    });
    return { ...updatedDoc, _rev: result.result.rev };
  } catch (err) {
    if (err.status === 409) {
      const error = new Error('ドキュメント更新の競合が発生しました。最新のデータを取得してから再試行してください。');
      error.statusCode = 409;
      error.code = 'CONFLICT';
      throw error;
    }
    throw err;
  }
}

/**
 * タスクの象限を変更する（ドラッグ&ドロップ用）
 *
 * @param {string} id - タスクの _id
 * @param {Object} data
 * @param {string} data._rev
 * @param {boolean} data.isImportant
 * @param {boolean} data.isUrgent
 * @returns {Promise<Object>} 更新後のタスクドキュメント
 */
async function moveTask(id, data) {
  const existing = await getTaskById(id);
  const isImportant = Boolean(data.isImportant);
  const isUrgent = Boolean(data.isUrgent);

  const updatedDoc = {
    ...existing,
    _rev: data._rev,
    isImportant,
    isUrgent,
    quadrant: computeQuadrant(isImportant, isUrgent),
    updatedAt: new Date().toISOString(),
  };

  try {
    const result = await client.putDocument({
      db: DB_NAME,
      docId: id,
      document: updatedDoc,
    });
    return { ...updatedDoc, _rev: result.result.rev };
  } catch (err) {
    if (err.status === 409) {
      const error = new Error('ドキュメント更新の競合が発生しました。最新のデータを取得してから再試行してください。');
      error.statusCode = 409;
      error.code = 'CONFLICT';
      throw error;
    }
    throw err;
  }
}

/**
 * タスクの完了状態をトグルする
 *
 * @param {string} id - タスクの _id
 * @param {Object} data
 * @param {string} data._rev
 * @param {boolean} data.completed
 * @returns {Promise<Object>} 更新後のタスクドキュメント
 */
async function toggleComplete(id, data) {
  const existing = await getTaskById(id);

  const updatedDoc = {
    ...existing,
    _rev: data._rev,
    completed: Boolean(data.completed),
    updatedAt: new Date().toISOString(),
  };

  try {
    const result = await client.putDocument({
      db: DB_NAME,
      docId: id,
      document: updatedDoc,
    });
    return { ...updatedDoc, _rev: result.result.rev };
  } catch (err) {
    if (err.status === 409) {
      const error = new Error('ドキュメント更新の競合が発生しました。最新のデータを取得してから再試行してください。');
      error.statusCode = 409;
      error.code = 'CONFLICT';
      throw error;
    }
    throw err;
  }
}

/**
 * タスクを削除する
 *
 * @param {string} id - タスクの _id
 * @param {string} rev - ドキュメントリビジョン
 * @returns {Promise<void>}
 */
async function deleteTask(id, rev) {
  try {
    await client.deleteDocument({
      db: DB_NAME,
      docId: id,
      rev,
    });
  } catch (err) {
    if (err.status === 404) {
      const error = new Error('タスクが見つかりません');
      error.statusCode = 404;
      error.code = 'TASK_NOT_FOUND';
      throw error;
    }
    if (err.status === 409) {
      const error = new Error('ドキュメント更新の競合が発生しました。最新のデータを取得してから再試行してください。');
      error.statusCode = 409;
      error.code = 'CONFLICT';
      throw error;
    }
    throw err;
  }
}

module.exports = {
  computeQuadrant,
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  moveTask,
  toggleComplete,
  deleteTask,
};
