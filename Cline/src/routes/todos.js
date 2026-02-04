/**
 * Todo API ルート
 * Todoタスクの作成・読取・更新・削除（CRUD）操作を提供
 */

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

/**
 * Todoルーターを作成
 * @param {Object} cloudant - Cloudantクライアント
 * @param {string} dbName - データベース名
 * @returns {Object} Expressルーター
 */
function createTodoRouter(cloudant, dbName) {
  /**
   * GET /api/todos
   * 全てのTodoを取得
   */
  router.get('/', async (req, res) => {
    try {
      // 全ドキュメントを取得
      const result = await cloudant.postAllDocs({
        db: dbName,
        includeDocs: true,
      });

      // デザインドキュメントを除外してTodoのみ抽出
      const todos = result.result.rows
        .filter(row => !row.id.startsWith('_design/'))
        .map(row => row.doc);

      res.json({
        success: true,
        data: todos,
      });
    } catch (error) {
      console.error('Todo取得エラー:', error);
      res.status(500).json({
        success: false,
        error: 'タスクの取得に失敗しました',
      });
    }
  });

  /**
   * GET /api/todos/:id
   * 特定のTodoを取得
   */
  router.get('/:id', async (req, res) => {
    try {
      const { id } = req.params;

      // IDでドキュメントを取得
      const result = await cloudant.getDocument({
        db: dbName,
        docId: id,
      });

      res.json({
        success: true,
        data: result.result,
      });
    } catch (error) {
      if (error.status === 404) {
        res.status(404).json({
          success: false,
          error: 'タスクが見つかりません',
        });
      } else {
        console.error('Todo取得エラー:', error);
        res.status(500).json({
          success: false,
          error: 'タスクの取得に失敗しました',
        });
      }
    }
  });

  /**
   * POST /api/todos
   * 新しいTodoを作成
   */
  router.post('/', async (req, res) => {
    try {
      const { title, description, quadrant } = req.body;

      // バリデーション: タスク名は必須
      if (!title || title.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'タスク名は必須です',
        });
      }

      // バリデーション: 象限は必須かつQ1-Q4のいずれか
      if (!quadrant || !['Q1', 'Q2', 'Q3', 'Q4'].includes(quadrant)) {
        return res.status(400).json({
          success: false,
          error: '象限（Q1～Q4）を選択してください',
        });
      }

      // 新しいTodoドキュメントを作成
      const now = new Date().toISOString();
      const newTodo = {
        _id: uuidv4(), // ユニークIDを生成
        title: title.trim(),
        description: description ? description.trim() : '',
        quadrant: quadrant,
        status: 'pending', // 初期ステータスは未完了
        createdAt: now,
        updatedAt: now,
      };

      // Cloudantに保存
      const result = await cloudant.postDocument({
        db: dbName,
        document: newTodo,
      });

      // 作成されたドキュメントを取得して返す
      const created = await cloudant.getDocument({
        db: dbName,
        docId: result.result.id,
      });

      res.status(201).json({
        success: true,
        data: created.result,
      });
    } catch (error) {
      console.error('Todo作成エラー:', error);
      res.status(500).json({
        success: false,
        error: 'タスクの作成に失敗しました',
      });
    }
  });

  /**
   * PUT /api/todos/:id
   * 既存のTodoを更新
   */
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, quadrant, status, _rev } = req.body;

      // バリデーション: リビジョン番号は必須（楽観的ロック）
      if (!_rev) {
        return res.status(400).json({
          success: false,
          error: 'リビジョン番号が必要です',
        });
      }

      // 既存のドキュメントを取得
      const existing = await cloudant.getDocument({
        db: dbName,
        docId: id,
      });

      // バリデーション
      if (title && title.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'タスク名は空にできません',
        });
      }

      if (quadrant && !['Q1', 'Q2', 'Q3', 'Q4'].includes(quadrant)) {
        return res.status(400).json({
          success: false,
          error: '象限はQ1～Q4のいずれかである必要があります',
        });
      }

      if (status && !['pending', 'completed'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'ステータスはpendingまたはcompletedである必要があります',
        });
      }

      // 更新するドキュメント
      const updatedTodo = {
        ...existing.result,
        _rev: _rev,
        title: title !== undefined ? title.trim() : existing.result.title,
        description: description !== undefined ? description.trim() : existing.result.description,
        quadrant: quadrant || existing.result.quadrant,
        status: status || existing.result.status,
        updatedAt: new Date().toISOString(),
      };

      // Cloudantで更新
      await cloudant.postDocument({
        db: dbName,
        document: updatedTodo,
      });

      // 更新されたドキュメントを取得して返す
      const updated = await cloudant.getDocument({
        db: dbName,
        docId: id,
      });

      res.json({
        success: true,
        data: updated.result,
      });
    } catch (error) {
      if (error.status === 404) {
        res.status(404).json({
          success: false,
          error: 'タスクが見つかりません',
        });
      } else if (error.status === 409) {
        res.status(409).json({
          success: false,
          error: 'ドキュメントが更新されています。再読み込みしてください',
        });
      } else {
        console.error('Todo更新エラー:', error);
        res.status(500).json({
          success: false,
          error: 'タスクの更新に失敗しました',
        });
      }
    }
  });

  /**
   * DELETE /api/todos/:id
   * Todoを削除
   */
  router.delete('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { rev } = req.query;

      // バリデーション: リビジョン番号は必須
      if (!rev) {
        return res.status(400).json({
          success: false,
          error: 'リビジョン番号が必要です',
        });
      }

      // ドキュメントを削除
      await cloudant.deleteDocument({
        db: dbName,
        docId: id,
        rev: rev,
      });

      res.json({
        success: true,
        message: 'タスクが削除されました',
      });
    } catch (error) {
      if (error.status === 404) {
        res.status(404).json({
          success: false,
          error: 'タスクが見つかりません',
        });
      } else if (error.status === 409) {
        res.status(409).json({
          success: false,
          error: 'ドキュメントが更新されています。再読み込みしてください',
        });
      } else {
        console.error('Todo削除エラー:', error);
        res.status(500).json({
          success: false,
          error: 'タスクの削除に失敗しました',
        });
      }
    }
  });

  return router;
}

module.exports = createTodoRouter;
