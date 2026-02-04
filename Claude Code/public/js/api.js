/**
 * API クライアント
 *
 * バックエンド REST API への通信を一元管理するモジュール。
 * 全ての API 呼び出しはこのオブジェクトを経由する。
 */
'use strict';

const API_BASE = '/api/tasks';

// eslint-disable-next-line no-unused-vars
const api = {
  /**
   * 全タスクを取得する
   * @param {Object} [filters] - { quadrant, completed }
   * @returns {Promise<{success: boolean, data: Array, count: number}>}
   */
  async getAllTasks(filters = {}) {
    const params = new URLSearchParams();
    if (filters.quadrant) params.set('quadrant', filters.quadrant);
    if (filters.completed !== undefined) params.set('completed', filters.completed);

    const query = params.toString();
    const url = query ? `${API_BASE}?${query}` : API_BASE;
    const res = await fetch(url);

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'タスクの取得に失敗しました');
    }
    return res.json();
  },

  /**
   * タスクを1件取得する
   * @param {string} id
   * @returns {Promise<{success: boolean, data: Object}>}
   */
  async getTask(id) {
    const res = await fetch(`${API_BASE}/${id}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'タスクの取得に失敗しました');
    }
    return res.json();
  },

  /**
   * タスクを新規作成する
   * @param {Object} task - { title, description, isImportant, isUrgent }
   * @returns {Promise<{success: boolean, data: Object}>}
   */
  async createTask(task) {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'タスクの作成に失敗しました');
    }
    return res.json();
  },

  /**
   * タスクを更新する
   * @param {string} id
   * @param {Object} task - { _rev, title, description, isImportant, isUrgent }
   * @returns {Promise<{success: boolean, data: Object}>}
   */
  async updateTask(id, task) {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'タスクの更新に失敗しました');
    }
    return res.json();
  },

  /**
   * タスクの象限を変更する（ドラッグ&ドロップ用）
   * @param {string} id
   * @param {Object} data - { _rev, isImportant, isUrgent }
   * @returns {Promise<{success: boolean, data: Object}>}
   */
  async moveTask(id, data) {
    const res = await fetch(`${API_BASE}/${id}/quadrant`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || '象限の変更に失敗しました');
    }
    return res.json();
  },

  /**
   * タスクの完了状態をトグルする
   * @param {string} id
   * @param {Object} data - { _rev, completed }
   * @returns {Promise<{success: boolean, data: Object}>}
   */
  async toggleComplete(id, data) {
    const res = await fetch(`${API_BASE}/${id}/complete`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || '完了状態の変更に失敗しました');
    }
    return res.json();
  },

  /**
   * タスクを削除する
   * @param {string} id
   * @param {string} rev
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async deleteTask(id, rev) {
    const res = await fetch(`${API_BASE}/${id}?rev=${encodeURIComponent(rev)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'タスクの削除に失敗しました');
    }
    return res.json();
  },
};
