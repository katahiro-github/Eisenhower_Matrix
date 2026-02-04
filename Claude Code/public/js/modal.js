/**
 * モーダルダイアログ管理
 *
 * タスク作成・編集モーダル、および削除確認モーダルの
 * 表示・非表示・フォーム操作を管理する。
 */
'use strict';

// eslint-disable-next-line no-unused-vars
const modal = {
  /** @type {HTMLElement} タスク編集モーダル */
  taskModal: document.getElementById('task-modal'),
  /** @type {HTMLElement} 削除確認モーダル */
  deleteModal: document.getElementById('delete-modal'),
  /** @type {HTMLFormElement} タスクフォーム */
  form: document.getElementById('task-form'),

  /** 現在削除対象のタスク情報 */
  _deleteTarget: null,

  /**
   * タスク作成モーダルを開く
   * @param {Object} [defaults] - { isImportant, isUrgent } 初期チェック状態
   */
  openCreate(defaults = {}) {
    document.getElementById('modal-title').textContent = 'タスク追加';
    document.getElementById('task-id').value = '';
    document.getElementById('task-rev').value = '';
    document.getElementById('task-title-input').value = '';
    document.getElementById('task-desc-input').value = '';
    document.getElementById('task-important').checked = defaults.isImportant || false;
    document.getElementById('task-urgent').checked = defaults.isUrgent || false;

    this.taskModal.classList.remove('hidden');
    document.getElementById('task-title-input').focus();
  },

  /**
   * タスク編集モーダルを開く
   * @param {Object} task - 編集するタスクオブジェクト
   */
  openEdit(task) {
    document.getElementById('modal-title').textContent = 'タスク編集';
    document.getElementById('task-id').value = task._id;
    document.getElementById('task-rev').value = task._rev;
    document.getElementById('task-title-input').value = task.title;
    document.getElementById('task-desc-input').value = task.description || '';
    document.getElementById('task-important').checked = task.isImportant;
    document.getElementById('task-urgent').checked = task.isUrgent;

    this.taskModal.classList.remove('hidden');
    document.getElementById('task-title-input').focus();
  },

  /**
   * タスクモーダルを閉じる
   */
  closeTask() {
    this.taskModal.classList.add('hidden');
    this.form.reset();
  },

  /**
   * 削除確認モーダルを開く
   * @param {string} id - 削除対象の _id
   * @param {string} rev - 削除対象の _rev
   */
  openDelete(id, rev) {
    this._deleteTarget = { id, rev };
    this.deleteModal.classList.remove('hidden');
  },

  /**
   * 削除確認モーダルを閉じる
   */
  closeDelete() {
    this._deleteTarget = null;
    this.deleteModal.classList.add('hidden');
  },

  /**
   * 現在の削除対象を返す
   * @returns {{ id: string, rev: string } | null}
   */
  getDeleteTarget() {
    return this._deleteTarget;
  },

  /**
   * フォームからタスクデータを取得する
   * @returns {Object} { id, rev, title, description, isImportant, isUrgent }
   */
  getFormData() {
    return {
      id: document.getElementById('task-id').value,
      rev: document.getElementById('task-rev').value,
      title: document.getElementById('task-title-input').value.trim(),
      description: document.getElementById('task-desc-input').value.trim(),
      isImportant: document.getElementById('task-important').checked,
      isUrgent: document.getElementById('task-urgent').checked,
    };
  },

  /**
   * イベントリスナーを初期化する
   * @param {Object} callbacks - { onSave, onDelete }
   */
  init(callbacks) {
    // キャンセルボタン
    document.getElementById('btn-cancel').addEventListener('click', () => {
      this.closeTask();
    });

    // オーバーレイクリックで閉じる
    this.taskModal.querySelector('.modal-overlay').addEventListener('click', () => {
      this.closeTask();
    });
    this.deleteModal.querySelector('.modal-overlay').addEventListener('click', () => {
      this.closeDelete();
    });

    // フォーム送信
    this.form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = this.getFormData();
      if (!data.title) return;
      await callbacks.onSave(data);
      this.closeTask();
    });

    // 削除確認
    document.getElementById('btn-delete-cancel').addEventListener('click', () => {
      this.closeDelete();
    });
    document.getElementById('btn-delete-confirm').addEventListener('click', async () => {
      const target = this.getDeleteTarget();
      if (target) {
        await callbacks.onDelete(target.id, target.rev);
      }
      this.closeDelete();
    });

    // Escキーで閉じる
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!this.taskModal.classList.contains('hidden')) {
          this.closeTask();
        }
        if (!this.deleteModal.classList.contains('hidden')) {
          this.closeDelete();
        }
      }
    });
  },
};
