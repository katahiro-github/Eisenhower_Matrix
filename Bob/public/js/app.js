/**
 * メインアプリケーションファイル
 * アプリケーションの初期化とイベント管理
 */

// グローバル変数
let currentEditingTodoId = null;
let currentDeletingTodo = null;

/**
 * タスク一覧を読み込む
 */
async function loadTodos() {
  try {
    UI.showLoading();
    const todos = await API.fetchTodos();
    UI.renderTodos(todos);
    
    // ドラッグ&ドロップの状態を更新
    DragDrop.updateDraggableState();
    
    // イベントリスナーを再設定
    setupTaskCardEvents();
  } catch (error) {
    console.error('タスクの読み込みに失敗しました:', error);
    UI.showToast('タスクの読み込みに失敗しました', 'error');
  } finally {
    UI.hideLoading();
  }
}

/**
 * タスクカードのイベントリスナーを設定
 */
function setupTaskCardEvents() {
  // チェックボックスのイベント
  document.querySelectorAll('.task-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', handleToggleComplete);
  });

  // 編集ボタンのイベント
  document.querySelectorAll('.btn-edit').forEach(button => {
    button.addEventListener('click', handleEditTask);
  });

  // 削除ボタンのイベント
  document.querySelectorAll('.btn-delete').forEach(button => {
    button.addEventListener('click', handleDeleteTask);
  });
}

/**
 * タスクの完了状態を切り替え
 * @param {Event} e - イベントオブジェクト
 */
async function handleToggleComplete(e) {
  const todoId = e.target.dataset.id;
  const isCompleted = e.target.checked;

  try {
    await API.toggleTodoComplete(todoId, isCompleted);
    
    // タスクカードのスタイルを更新
    const taskCard = e.target.closest('.task-card');
    if (isCompleted) {
      taskCard.classList.add('completed');
    } else {
      taskCard.classList.remove('completed');
    }

    UI.showToast(
      isCompleted ? 'タスクを完了しました' : 'タスクを未完了に戻しました',
      'success'
    );
  } catch (error) {
    console.error('タスクの更新に失敗しました:', error);
    UI.showToast('タスクの更新に失敗しました', 'error');
    
    // エラー時はチェックボックスを元に戻す
    e.target.checked = !isCompleted;
  }
}

/**
 * タスク編集ボタンのクリック処理
 * @param {Event} e - イベントオブジェクト
 */
async function handleEditTask(e) {
  const todoId = e.target.dataset.id;

  try {
    UI.showLoading();
    
    // タスクデータを取得
    const todo = await API.fetchTodoById(todoId);
    
    // フォームにデータを設定
    UI.setTaskFormData(todo);
    
    // 編集モードを設定
    currentEditingTodoId = todoId;
    document.getElementById('modalTitle').textContent = 'タスク編集';
    
    // モーダルを表示
    UI.showModal('taskModal');
  } catch (error) {
    console.error('タスクの取得に失敗しました:', error);
    UI.showToast('タスクの取得に失敗しました', 'error');
  } finally {
    UI.hideLoading();
  }
}

/**
 * タスク削除ボタンのクリック処理
 * @param {Event} e - イベントオブジェクト
 */
async function handleDeleteTask(e) {
  const todoId = e.target.dataset.id;

  try {
    // タスクデータを取得
    const todo = await API.fetchTodoById(todoId);
    
    // 削除確認モーダルにデータを設定
    currentDeletingTodo = todo;
    UI.setDeleteModalData(todo);
    
    // モーダルを表示
    UI.showModal('deleteModal');
  } catch (error) {
    console.error('タスクの取得に失敗しました:', error);
    UI.showToast('タスクの取得に失敗しました', 'error');
  }
}

/**
 * タスクフォームの送信処理
 * @param {Event} e - イベントオブジェクト
 */
async function handleTaskFormSubmit(e) {
  e.preventDefault();

  // フォームデータを取得
  const formData = UI.getTaskFormData();

  // バリデーション
  const errors = {};
  if (!formData.title) {
    errors.title = 'タイトルは必須です';
  }
  if (!formData.quadrant) {
    errors.quadrant = '象限を選択してください';
  }

  if (Object.keys(errors).length > 0) {
    UI.showFormErrors(errors);
    return;
  }

  try {
    UI.showLoading();

    if (currentEditingTodoId) {
      // 更新
      await API.updateTodo(currentEditingTodoId, formData);
      UI.showToast('タスクを更新しました', 'success');
    } else {
      // 新規作成
      await API.createTodo(formData);
      UI.showToast('タスクを作成しました', 'success');
    }

    // モーダルを閉じる
    UI.hideModal('taskModal');
    UI.clearTaskForm();
    currentEditingTodoId = null;

    // タスク一覧を再読み込み
    await loadTodos();
  } catch (error) {
    console.error('タスクの保存に失敗しました:', error);
    UI.showToast(error.message || 'タスクの保存に失敗しました', 'error');
  } finally {
    UI.hideLoading();
  }
}

/**
 * タスク削除の確認処理
 */
async function handleConfirmDelete() {
  if (!currentDeletingTodo) return;

  try {
    UI.showLoading();

    await API.deleteTodo(currentDeletingTodo._id);
    UI.showToast('タスクを削除しました', 'success');

    // モーダルを閉じる
    UI.hideModal('deleteModal');
    currentDeletingTodo = null;

    // タスク一覧を再読み込み
    await loadTodos();
  } catch (error) {
    console.error('タスクの削除に失敗しました:', error);
    UI.showToast('タスクの削除に失敗しました', 'error');
  } finally {
    UI.hideLoading();
  }
}

/**
 * イベントリスナーを設定
 */
function setupEventListeners() {
  // 新規タスクボタン
  document.getElementById('newTaskBtn').addEventListener('click', () => {
    currentEditingTodoId = null;
    UI.clearTaskForm();
    document.getElementById('modalTitle').textContent = '新規タスク作成';
    UI.showModal('taskModal');
  });

  // タスクフォームの送信
  document.getElementById('taskForm').addEventListener('submit', handleTaskFormSubmit);

  // タスクモーダルのキャンセルボタン
  document.getElementById('cancelTaskBtn').addEventListener('click', () => {
    UI.hideModal('taskModal');
    UI.clearTaskForm();
    currentEditingTodoId = null;
  });

  // タスクモーダルの閉じるボタン
  document.getElementById('modalCloseBtn').addEventListener('click', () => {
    UI.hideModal('taskModal');
    UI.clearTaskForm();
    currentEditingTodoId = null;
  });

  // タスクモーダルのオーバーレイクリック
  document.getElementById('modalOverlay').addEventListener('click', () => {
    UI.hideModal('taskModal');
    UI.clearTaskForm();
    currentEditingTodoId = null;
  });

  // 削除確認ボタン
  document.getElementById('confirmDeleteBtn').addEventListener('click', handleConfirmDelete);

  // 削除キャンセルボタン
  document.getElementById('cancelDeleteBtn').addEventListener('click', () => {
    UI.hideModal('deleteModal');
    currentDeletingTodo = null;
  });

  // 削除モーダルの閉じるボタン
  document.getElementById('deleteModalCloseBtn').addEventListener('click', () => {
    UI.hideModal('deleteModal');
    currentDeletingTodo = null;
  });

  // 削除モーダルのオーバーレイクリック
  document.getElementById('deleteModalOverlay').addEventListener('click', () => {
    UI.hideModal('deleteModal');
    currentDeletingTodo = null;
  });

  // Escキーでモーダルを閉じる
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const taskModal = document.getElementById('taskModal');
      const deleteModal = document.getElementById('deleteModal');
      
      if (taskModal.classList.contains('active')) {
        UI.hideModal('taskModal');
        UI.clearTaskForm();
        currentEditingTodoId = null;
      }
      
      if (deleteModal.classList.contains('active')) {
        UI.hideModal('deleteModal');
        currentDeletingTodo = null;
      }
    }
  });

  // ウィンドウリサイズ時にドラッグ状態を更新
  window.addEventListener('resize', () => {
    DragDrop.updateDraggableState();
  });
}

/**
 * アプリケーションを初期化
 */
async function init() {
  try {
    console.log('アプリケーションを初期化しています...');

    // イベントリスナーを設定
    setupEventListeners();

    // ドラッグ&ドロップを初期化
    DragDrop.setupDragAndDrop();

    // タスク一覧を読み込み
    await loadTodos();

    console.log('アプリケーションの初期化が完了しました');
  } catch (error) {
    console.error('アプリケーションの初期化に失敗しました:', error);
    UI.showToast('アプリケーションの初期化に失敗しました', 'error');
  }
}

// DOMの読み込み完了後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// グローバルスコープに公開（他のモジュールから使用するため）
window.loadTodos = loadTodos;

// Made with Bob
