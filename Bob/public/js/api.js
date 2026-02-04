/**
 * API通信モジュール
 * バックエンドAPIとの通信を管理する
 */

const API = (() => {
  // APIのベースURL
  const BASE_URL = '/api/todos';

  /**
   * HTTPリクエストを送信する共通関数
   * @param {string} url - リクエストURL
   * @param {Object} options - fetchオプション
   * @returns {Promise<Object>} レスポンスデータ
   */
  async function request(url, options = {}) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        // エラーレスポンスの場合
        throw new Error(data.error?.message || 'リクエストに失敗しました');
      }

      return data;
    } catch (error) {
      console.error('APIリクエストエラー:', error);
      throw error;
    }
  }

  /**
   * 全タスクを取得
   * @param {Object} params - クエリパラメータ
   * @returns {Promise<Array>} タスク一覧
   */
  async function fetchTodos(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
    const data = await request(url);
    return data.data;
  }

  /**
   * 特定のタスクを取得
   * @param {string} id - タスクID
   * @returns {Promise<Object>} タスクデータ
   */
  async function fetchTodoById(id) {
    const data = await request(`${BASE_URL}/${id}`);
    return data.data;
  }

  /**
   * タスクを作成
   * @param {Object} todoData - タスクデータ
   * @returns {Promise<Object>} 作成されたタスク
   */
  async function createTodo(todoData) {
    const data = await request(BASE_URL, {
      method: 'POST',
      body: JSON.stringify(todoData),
    });
    return data.data;
  }

  /**
   * タスクを更新
   * @param {string} id - タスクID
   * @param {Object} updates - 更新データ
   * @returns {Promise<Object>} 更新されたタスク
   */
  async function updateTodo(id, updates) {
    const data = await request(`${BASE_URL}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return data.data;
  }

  /**
   * タスクを削除
   * @param {string} id - タスクID
   * @returns {Promise<void>}
   */
  async function deleteTodo(id) {
    await request(`${BASE_URL}/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * タスクの完了状態を切り替え
   * @param {string} id - タスクID
   * @param {boolean} isCompleted - 完了フラグ
   * @returns {Promise<Object>} 更新されたタスク
   */
  async function toggleTodoComplete(id, isCompleted) {
    return await updateTodo(id, { isCompleted });
  }

  /**
   * タスクの象限を変更
   * @param {string} id - タスクID
   * @param {number} quadrant - 新しい象限番号
   * @returns {Promise<Object>} 更新されたタスク
   */
  async function moveTodoToQuadrant(id, quadrant) {
    return await updateTodo(id, { quadrant });
  }

  // 公開API
  return {
    fetchTodos,
    fetchTodoById,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodoComplete,
    moveTodoToQuadrant,
  };
})();

// Made with Bob
