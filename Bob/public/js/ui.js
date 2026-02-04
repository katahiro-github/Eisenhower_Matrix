/**
 * UI操作モジュール
 * DOM操作、タスクカードの生成、モーダル管理を行う
 */

const UI = (() => {
  /**
   * タスクカードのHTMLを生成
   * @param {Object} todo - タスクデータ
   * @returns {string} タスクカードのHTML
   */
  function createTaskCardHTML(todo) {
    const completedClass = todo.isCompleted ? 'completed' : '';
    const checkedAttr = todo.isCompleted ? 'checked' : '';
    
    // 説明文を省略表示（100文字まで）
    const description = todo.description 
      ? (todo.description.length > 100 
          ? todo.description.substring(0, 100) + '...' 
          : todo.description)
      : '';

    return `
      <div class="task-card ${completedClass}" 
           data-id="${todo._id}" 
           data-quadrant="${todo.quadrant}"
           draggable="true">
        <div class="task-header">
          <input type="checkbox" 
                 class="task-checkbox" 
                 ${checkedAttr}
                 data-id="${todo._id}"
                 aria-label="タスクを完了済みにする">
          <h3 class="task-title">${escapeHtml(todo.title)}</h3>
        </div>
        ${description ? `<p class="task-description">${escapeHtml(description)}</p>` : ''}
        <div class="task-actions">
          <button class="btn btn-secondary btn-edit" 
                  data-id="${todo._id}"
                  aria-label="タスクを編集">
            編集
          </button>
          <button class="btn btn-danger btn-delete" 
                  data-id="${todo._id}"
                  aria-label="タスクを削除">
            削除
          </button>
        </div>
      </div>
    `;
  }

  /**
   * HTMLエスケープ
   * @param {string} text - エスケープするテキスト
   * @returns {string} エスケープされたテキスト
   */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * タスク一覧を描画
   * @param {Array} todos - タスク配列
   */
  function renderTodos(todos) {
    // 各象限をクリア
    for (let i = 1; i <= 4; i++) {
      const quadrantContent = document.getElementById(`quadrant-${i}`);
      quadrantContent.innerHTML = '';
    }

    // タスクを象限ごとに配置
    todos.forEach(todo => {
      const quadrantContent = document.getElementById(`quadrant-${todo.quadrant}`);
      const taskCard = document.createElement('div');
      taskCard.innerHTML = createTaskCardHTML(todo);
      quadrantContent.appendChild(taskCard.firstElementChild);
    });

    // タスクがない象限にメッセージを表示
    for (let i = 1; i <= 4; i++) {
      const quadrantContent = document.getElementById(`quadrant-${i}`);
      if (quadrantContent.children.length === 0) {
        quadrantContent.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">タスクがありません</p>';
      }
    }
  }

  /**
   * モーダルを表示
   * @param {string} modalId - モーダルのID
   */
  function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      
      // フォーカスをモーダル内に移動
      const firstInput = modal.querySelector('input, textarea, button');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
      }
    }
  }

  /**
   * モーダルを非表示
   * @param {string} modalId - モーダルのID
   */
  function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * タスクフォームをクリア
   */
  function clearTaskForm() {
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDescription').value = '';
    document.getElementById('taskCompleted').checked = false;
    
    // ラジオボタンの選択を解除
    const radios = document.querySelectorAll('input[name="quadrant"]');
    radios.forEach(radio => radio.checked = false);
    
    // エラーメッセージをクリア
    clearFormErrors();
    
    // 完了チェックボックスを非表示
    document.getElementById('completedGroup').style.display = 'none';
  }

  /**
   * フォームエラーをクリア
   */
  function clearFormErrors() {
    const errorElements = document.querySelectorAll('.form-error');
    errorElements.forEach(el => el.textContent = '');
  }

  /**
   * フォームエラーを表示
   * @param {Object} errors - エラーオブジェクト
   */
  function showFormErrors(errors) {
    clearFormErrors();
    
    Object.keys(errors).forEach(field => {
      const errorElement = document.getElementById(`${field}Error`);
      if (errorElement) {
        errorElement.textContent = errors[field];
      }
    });
  }

  /**
   * トースト通知を表示
   * @param {string} message - メッセージ
   * @param {string} type - タイプ (success, error, warning)
   */
  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : '⚠';
    
    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${escapeHtml(message)}</span>
      <button class="toast-close" aria-label="通知を閉じる">&times;</button>
    `;
    
    container.appendChild(toast);
    
    // 閉じるボタンのイベント
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      toast.remove();
    });
    
    // 3秒後に自動で削除
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  /**
   * ローディング表示
   */
  function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
      overlay.style.display = 'flex';
    }
  }

  /**
   * ローディング非表示
   */
  function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
      overlay.style.display = 'none';
    }
  }

  /**
   * タスクフォームにデータを設定（編集用）
   * @param {Object} todo - タスクデータ
   */
  function setTaskFormData(todo) {
    document.getElementById('taskTitle').value = todo.title;
    document.getElementById('taskDescription').value = todo.description || '';
    document.getElementById('taskCompleted').checked = todo.isCompleted;
    
    // 象限のラジオボタンを選択
    const radio = document.querySelector(`input[name="quadrant"][value="${todo.quadrant}"]`);
    if (radio) {
      radio.checked = true;
    }
    
    // 完了チェックボックスを表示
    document.getElementById('completedGroup').style.display = 'block';
  }

  /**
   * タスクフォームからデータを取得
   * @returns {Object} タスクデータ
   */
  function getTaskFormData() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const quadrantRadio = document.querySelector('input[name="quadrant"]:checked');
    const quadrant = quadrantRadio ? parseInt(quadrantRadio.value, 10) : null;
    const isCompleted = document.getElementById('taskCompleted').checked;
    
    return {
      title,
      description,
      quadrant,
      isCompleted,
    };
  }

  /**
   * 削除確認モーダルにタスク情報を設定
   * @param {Object} todo - タスクデータ
   */
  function setDeleteModalData(todo) {
    const titleElement = document.getElementById('deleteTaskTitle');
    if (titleElement) {
      titleElement.textContent = todo.title;
    }
  }

  // 公開API
  return {
    createTaskCardHTML,
    renderTodos,
    showModal,
    hideModal,
    clearTaskForm,
    clearFormErrors,
    showFormErrors,
    showToast,
    showLoading,
    hideLoading,
    setTaskFormData,
    getTaskFormData,
    setDeleteModalData,
    escapeHtml,
  };
})();

// Made with Bob
