/**
 * TODOコントローラー
 * TODOタスクのビジネスロジックを実装する
 */

const Todo = require('../models/Todo');
const { getDatabase } = require('../config/database');
const logger = require('../utils/logger');

/**
 * 全タスクを取得
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 */
async function getAllTodos(req, res) {
  try {
    const db = getDatabase();
    const { quadrant, completed } = req.query;

    // クエリセレクターの構築
    const selector = { type: 'todo' };
    
    if (quadrant !== undefined) {
      selector.quadrant = quadrant;
    }
    
    if (completed !== undefined) {
      selector.isCompleted = completed;
    }

    // データベースから取得
    // 注: ソートはクライアント側で行うか、インデックスに含める必要がある
    const result = await db.find({
      selector,
    });

    // クライアント側でソート（createdAtの降順）
    result.docs.sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    logger.info('タスク一覧を取得しました', { count: result.docs.length });

    res.status(200).json({
      success: true,
      data: result.docs,
      count: result.docs.length,
    });
  } catch (error) {
    logger.error('タスク一覧の取得に失敗しました', { error: error.message });
    throw error;
  }
}

/**
 * 特定のタスクを取得
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 */
async function getTodoById(req, res) {
  try {
    const db = getDatabase();
    const { id } = req.params;

    // データベースから取得
    const doc = await db.get(id);

    // typeがtodoでない場合はエラー
    if (doc.type !== 'todo') {
      const error = new Error('指定されたドキュメントはTODOタスクではありません');
      error.status = 404;
      throw error;
    }

    logger.info('タスクを取得しました', { id });

    res.status(200).json({
      success: true,
      data: doc,
    });
  } catch (error) {
    if (error.message === 'ドキュメントが見つかりません') {
      error.status = 404;
    }
    logger.error('タスクの取得に失敗しました', { id: req.params.id, error: error.message });
    throw error;
  }
}

/**
 * タスクを作成
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 */
async function createTodo(req, res) {
  try {
    const db = getDatabase();
    const { title, description, quadrant } = req.validatedData;

    // Todoインスタンスを作成
    const todo = new Todo({
      title,
      description,
      quadrant,
    });

    // バリデーション
    todo.validate();

    // データベースに保存
    const result = await db.insert(todo.toJSON());

    // 作成されたドキュメントを取得
    const createdDoc = await db.get(result.id);

    logger.info('タスクを作成しました', { id: result.id, title });

    res.status(201).json({
      success: true,
      data: createdDoc,
      message: 'タスクを作成しました',
    });
  } catch (error) {
    logger.error('タスクの作成に失敗しました', { error: error.message });
    throw error;
  }
}

/**
 * タスクを更新
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 */
async function updateTodo(req, res) {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const updates = req.validatedData;

    // 既存のドキュメントを取得
    const existingDoc = await db.get(id);

    // typeがtodoでない場合はエラー
    if (existingDoc.type !== 'todo') {
      const error = new Error('指定されたドキュメントはTODOタスクではありません');
      error.status = 404;
      throw error;
    }

    // Todoインスタンスを作成
    const todo = Todo.fromCloudant(existingDoc);

    // 更新内容を適用
    if (updates.title !== undefined) {
      todo.title = updates.title;
    }
    if (updates.description !== undefined) {
      todo.description = updates.description;
    }
    if (updates.quadrant !== undefined) {
      todo.moveToQuadrant(updates.quadrant);
    }
    if (updates.isCompleted !== undefined) {
      if (updates.isCompleted) {
        todo.complete();
      } else {
        todo.uncomplete();
      }
    } else {
      // isCompletedが指定されていない場合は更新日時のみ更新
      todo.touch();
    }

    // バリデーション
    todo.validate();

    // データベースに保存
    const result = await db.insert(todo.toJSON());

    // 更新されたドキュメントを取得
    const updatedDoc = await db.get(result.id);

    logger.info('タスクを更新しました', { id, title: todo.title });

    res.status(200).json({
      success: true,
      data: updatedDoc,
      message: 'タスクを更新しました',
    });
  } catch (error) {
    if (error.message === 'ドキュメントが見つかりません') {
      error.status = 404;
    }
    logger.error('タスクの更新に失敗しました', { id: req.params.id, error: error.message });
    throw error;
  }
}

/**
 * タスクを削除
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 */
async function deleteTodo(req, res) {
  try {
    const db = getDatabase();
    const { id } = req.params;

    // 既存のドキュメントを取得
    const existingDoc = await db.get(id);

    // typeがtodoでない場合はエラー
    if (existingDoc.type !== 'todo') {
      const error = new Error('指定されたドキュメントはTODOタスクではありません');
      error.status = 404;
      throw error;
    }

    // データベースから削除
    await db.destroy(existingDoc._id, existingDoc._rev);

    logger.info('タスクを削除しました', { id, title: existingDoc.title });

    res.status(200).json({
      success: true,
      message: 'タスクを削除しました',
    });
  } catch (error) {
    if (error.message === 'ドキュメントが見つかりません') {
      error.status = 404;
    }
    logger.error('タスクの削除に失敗しました', { id: req.params.id, error: error.message });
    throw error;
  }
}

module.exports = {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
};

// Made with Bob
