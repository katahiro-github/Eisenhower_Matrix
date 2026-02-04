/**
 * メインアプリケーション
 *
 * ページ初期化、タスクの描画、イベントハンドリングを統括する。
 * api.js, modal.js, dragdrop.js に依存する。
 */
'use strict';

const app = {
  /** タスクデータのローカルキャッシュ（_id → task） */
  tasks: new Map(),

  /**
   * アプリケーション初期化
   */
  async init() {
    // 新規タスクボタン
    document.getElementById('btn-new-task').addEventListener('click', () => {
      modal.openCreate();
    });

    // モーダルの初期化（保存・削除コールバック）
    modal.init({
      onSave: (data) => this.handleSave(data),
      onDelete: (id, rev) => this.handleDelete(id, rev),
    });

    // ドラッグ&ドロップの初期化
    dragdrop.init((taskId, taskRev, isImportant, isUrgent) =>
      this.handleMove(taskId, taskRev, isImportant, isUrgent)
    );

    // 初期データ読み込み
    await this.loadAllTasks();
  },

  /**
   * 全タスクをサーバーから取得し描画する
   */
  async loadAllTasks() {
    try {
      const result = await api.getAllTasks();
      this.tasks.clear();
      result.data.forEach((task) => {
        this.tasks.set(task._id, task);
      });
      this.renderAllQuadrants();
    } catch (err) {
      this.showToast('タスクの読み込みに失敗しました: ' + err.message, 'error');
    }
  },

  /**
   * 全象限を再描画する
   */
  renderAllQuadrants() {
    for (let q = 1; q <= 4; q++) {
      this.renderQuadrant(q);
    }
  },

  /**
   * 指定した象限のタスクリストを描画する
   * @param {number} quadrant - 象限番号（1〜4）
   */
  renderQuadrant(quadrant) {
    const listEl = document.getElementById(`task-list-${quadrant}`);
    const countEl = document.getElementById(`count-${quadrant}`);

    // 該当象限のタスクを抽出してソート
    const quadrantTasks = [];
    this.tasks.forEach((task) => {
      if (task.quadrant === quadrant) {
        quadrantTasks.push(task);
      }
    });
    quadrantTasks.sort((a, b) => {
      // 未完了を先に、同じなら displayOrder 順
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.displayOrder - b.displayOrder;
    });

    // カウント更新
    const incompleteCount = quadrantTasks.filter((t) => !t.completed).length;
    countEl.textContent = incompleteCount;

    // DOM構築
    listEl.innerHTML = '';
    if (quadrantTasks.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'empty-message';
      emptyMsg.textContent = 'タスクがありません';
      listEl.appendChild(emptyMsg);
      return;
    }

    quadrantTasks.forEach((task) => {
      const card = this.createTaskCard(task);
      listEl.appendChild(card);
    });
  },

  /**
   * タスクカードの DOM 要素を生成する
   * @param {Object} task - タスクオブジェクト
   * @returns {HTMLElement}
   */
  createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card' + (task.completed ? ' completed' : '');
    card.dataset.id = task._id;
    card.dataset.rev = task._rev;
    card.dataset.quadrant = task.quadrant;

    // ヘッダー（チェックボックス + タイトル）
    const header = document.createElement('div');
    header.className = 'task-card-header';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-complete-cb';
    checkbox.checked = task.completed;
    checkbox.title = task.completed ? '未完了に戻す' : '完了にする';
    checkbox.addEventListener('change', () => {
      this.handleToggleComplete(task._id, task._rev, !task.completed);
    });

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    header.appendChild(checkbox);
    header.appendChild(title);
    card.appendChild(header);

    // 説明文
    if (task.description) {
      const desc = document.createElement('p');
      desc.className = 'task-description';
      desc.textContent = task.description;
      card.appendChild(desc);
    }

    // アクションボタン
    const actions = document.createElement('div');
    actions.className = 'task-card-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-icon btn-edit';
    editBtn.title = '編集';
    editBtn.innerHTML = '&#9998;';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      modal.openEdit(task);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-icon btn-delete';
    deleteBtn.title = '削除';
    deleteBtn.innerHTML = '&#10005;';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      modal.openDelete(task._id, task._rev);
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    card.appendChild(actions);

    // ドラッグ可能にする
    dragdrop.enableDrag(card);

    return card;
  },

  /**
   * タスク保存ハンドラ（新規作成 or 更新）
   * @param {Object} data - modal.getFormData() の戻り値
   */
  async handleSave(data) {
    try {
      if (data.id) {
        // 更新
        const result = await api.updateTask(data.id, {
          _rev: data.rev,
          title: data.title,
          description: data.description,
          isImportant: data.isImportant,
          isUrgent: data.isUrgent,
        });
        this.tasks.set(result.data._id, result.data);
        this.showToast('タスクを更新しました', 'success');
      } else {
        // 新規作成
        const result = await api.createTask({
          title: data.title,
          description: data.description,
          isImportant: data.isImportant,
          isUrgent: data.isUrgent,
        });
        this.tasks.set(result.data._id, result.data);
        this.showToast('タスクを作成しました', 'success');
      }
      this.renderAllQuadrants();
    } catch (err) {
      this.showToast('保存に失敗しました: ' + err.message, 'error');
      await this.loadAllTasks();
    }
  },

  /**
   * タスク削除ハンドラ
   * @param {string} id
   * @param {string} rev
   */
  async handleDelete(id, rev) {
    try {
      await api.deleteTask(id, rev);
      this.tasks.delete(id);
      this.renderAllQuadrants();
      this.showToast('タスクを削除しました', 'success');
    } catch (err) {
      this.showToast('削除に失敗しました: ' + err.message, 'error');
      await this.loadAllTasks();
    }
  },

  /**
   * 完了トグルハンドラ
   * @param {string} id
   * @param {string} rev
   * @param {boolean} completed
   */
  async handleToggleComplete(id, rev, completed) {
    try {
      const result = await api.toggleComplete(id, { _rev: rev, completed });
      this.tasks.set(result.data._id, result.data);
      this.renderAllQuadrants();
    } catch (err) {
      this.showToast('状態の変更に失敗しました: ' + err.message, 'error');
      await this.loadAllTasks();
    }
  },

  /**
   * 象限移動ハンドラ（ドラッグ&ドロップ）
   * @param {string} taskId
   * @param {string} taskRev
   * @param {boolean} isImportant
   * @param {boolean} isUrgent
   */
  async handleMove(taskId, taskRev, isImportant, isUrgent) {
    try {
      const result = await api.moveTask(taskId, {
        _rev: taskRev,
        isImportant,
        isUrgent,
      });
      this.tasks.set(result.data._id, result.data);
      this.renderAllQuadrants();
      this.showToast('タスクを移動しました', 'success');
    } catch (err) {
      this.showToast('移動に失敗しました: ' + err.message, 'error');
      await this.loadAllTasks();
    }
  },

  /**
   * トースト通知を表示する
   * @param {string} message
   * @param {'success'|'error'|'info'} type
   */
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
  },
};

// DOM 読み込み完了後にアプリを初期化
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
