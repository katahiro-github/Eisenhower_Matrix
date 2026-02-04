/**
 * アイゼンハワーマトリックス TODOリスト
 * クライアントサイドJavaScript
 * 
 * APIとの通信、DOM操作、イベントハンドリングを管理
 */

// ========================================
// グローバル変数
// ========================================

const API_BASE_URL = '/api/todos';
let currentEditingTask = null; // 現在編集中のタスク

// ========================================
// DOM要素の取得
// ========================================

const elements = {
    // ボタン
    addTaskBtn: document.getElementById('addTaskBtn'),
    closeModalBtn: document.getElementById('closeModal'),
    cancelBtn: document.getElementById('cancelBtn'),
    
    // モーダルとフォーム
    modal: document.getElementById('taskModal'),
    modalTitle: document.getElementById('modalTitle'),
    taskForm: document.getElementById('taskForm'),
    taskTitle: document.getElementById('taskTitle'),
    taskDescription: document.getElementById('taskDescription'),
    taskQuadrant: document.getElementById('taskQuadrant'),
    
    // タスクリスト（各象限）
    q1Tasks: document.getElementById('q1-tasks'),
    q2Tasks: document.getElementById('q2-tasks'),
    q3Tasks: document.getElementById('q3-tasks'),
    q4Tasks: document.getElementById('q4-tasks'),
    
    // ローディングと通知
    loading: document.getElementById('loading'),
    notification: document.getElementById('notification'),
};

// ========================================
// 初期化
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('アプリケーションを初期化しています...');
    
    // イベントリスナーの設定
    setupEventListeners();
    
    // 全タスクを読み込む
    loadAllTasks();
});

// ========================================
// イベントリスナーの設定
// ========================================

function setupEventListeners() {
    // 新規タスク追加ボタン
    elements.addTaskBtn.addEventListener('click', openAddTaskModal);
    
    // モーダルを閉じる
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.cancelBtn.addEventListener('click', closeModal);
    
    // モーダル外クリックで閉じる
    elements.modal.addEventListener('click', (e) => {
        if (e.target === elements.modal) {
            closeModal();
        }
    });
    
    // フォーム送信
    elements.taskForm.addEventListener('submit', handleFormSubmit);
}

// ========================================
// モーダル操作
// ========================================

/**
 * 新規タスク追加モーダルを開く
 */
function openAddTaskModal() {
    currentEditingTask = null;
    elements.modalTitle.textContent = '新しいタスクを追加';
    elements.taskForm.reset();
    elements.modal.classList.add('show');
}

/**
 * タスク編集モーダルを開く
 * @param {Object} task - 編集するタスクオブジェクト
 */
function openEditTaskModal(task) {
    currentEditingTask = task;
    elements.modalTitle.textContent = 'タスクを編集';
    elements.taskTitle.value = task.title;
    elements.taskDescription.value = task.description || '';
    elements.taskQuadrant.value = task.quadrant;
    elements.modal.classList.add('show');
}

/**
 * モーダルを閉じる
 */
function closeModal() {
    elements.modal.classList.remove('show');
    elements.taskForm.reset();
    currentEditingTask = null;
}

// ========================================
// API通信
// ========================================

/**
 * 全タスクを取得して表示
 */
async function loadAllTasks() {
    showLoading(true);
    
    try {
        const response = await fetch(API_BASE_URL);
        const data = await response.json();
        
        if (data.success) {
            displayTasks(data.data);
        } else {
            showNotification('タスクの取得に失敗しました', 'error');
        }
    } catch (error) {
        console.error('タスク取得エラー:', error);
        showNotification('データの取得に失敗しました', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * フォーム送信処理（新規作成または更新）
 */
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        title: elements.taskTitle.value.trim(),
        description: elements.taskDescription.value.trim(),
        quadrant: elements.taskQuadrant.value,
    };
    
    // バリデーション
    if (!formData.title) {
        showNotification('タスク名を入力してください', 'error');
        return;
    }
    
    if (!formData.quadrant) {
        showNotification('象限を選択してください', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        let response;
        
        if (currentEditingTask) {
            // 更新
            response = await fetch(`${API_BASE_URL}/${currentEditingTask._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    _rev: currentEditingTask._rev,
                }),
            });
        } else {
            // 新規作成
            response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            showNotification(
                currentEditingTask ? 'タスクを更新しました' : 'タスクを作成しました',
                'success'
            );
            closeModal();
            loadAllTasks();
        } else {
            showNotification(data.error || '保存に失敗しました', 'error');
        }
    } catch (error) {
        console.error('保存エラー:', error);
        showNotification('保存に失敗しました', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * タスクのステータスを切り替え（完了/未完了）
 */
async function toggleTaskStatus(task) {
    showLoading(true);
    
    try {
        const newStatus = task.status === 'completed' ? 'pending' : 'completed';
        
        const response = await fetch(`${API_BASE_URL}/${task._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: task.title,
                description: task.description,
                quadrant: task.quadrant,
                status: newStatus,
                _rev: task._rev,
            }),
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadAllTasks();
        } else {
            showNotification(data.error || 'ステータスの更新に失敗しました', 'error');
        }
    } catch (error) {
        console.error('ステータス更新エラー:', error);
        showNotification('ステータスの更新に失敗しました', 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * タスクを削除
 */
async function deleteTask(task) {
    if (!confirm('このタスクを削除してもよろしいですか？')) {
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/${task._id}?rev=${task._rev}`, {
            method: 'DELETE',
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('タスクを削除しました', 'success');
            loadAllTasks();
        } else {
            showNotification(data.error || '削除に失敗しました', 'error');
        }
    } catch (error) {
        console.error('削除エラー:', error);
        showNotification('削除に失敗しました', 'error');
    } finally {
        showLoading(false);
    }
}

// ========================================
// 表示処理
// ========================================

/**
 * タスクを画面に表示
 * @param {Array} tasks - タスクの配列
 */
function displayTasks(tasks) {
    // 各象限のタスクリストをクリア
    elements.q1Tasks.innerHTML = '';
    elements.q2Tasks.innerHTML = '';
    elements.q3Tasks.innerHTML = '';
    elements.q4Tasks.innerHTML = '';
    
    // タスクを象限ごとに分類して表示
    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        
        switch (task.quadrant) {
            case 'Q1':
                elements.q1Tasks.appendChild(taskCard);
                break;
            case 'Q2':
                elements.q2Tasks.appendChild(taskCard);
                break;
            case 'Q3':
                elements.q3Tasks.appendChild(taskCard);
                break;
            case 'Q4':
                elements.q4Tasks.appendChild(taskCard);
                break;
        }
    });
}

/**
 * タスクカードのHTML要素を作成
 * @param {Object} task - タスクオブジェクト
 * @returns {HTMLElement} タスクカードのDOM要素
 */
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.status === 'completed' ? 'completed' : ''}`;
    
    // タスクタイトル
    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;
    
    // タスク説明（あれば）
    const description = document.createElement('div');
    description.className = 'task-description';
    description.textContent = task.description || '';
    if (!task.description) {
        description.style.display = 'none';
    }
    
    // フッター（チェックボックスとボタン）
    const footer = document.createElement('div');
    footer.className = 'task-footer';
    
    // 完了チェックボックス
    const checkbox = document.createElement('label');
    checkbox.className = 'task-checkbox';
    
    const checkboxInput = document.createElement('input');
    checkboxInput.type = 'checkbox';
    checkboxInput.checked = task.status === 'completed';
    checkboxInput.addEventListener('change', () => toggleTaskStatus(task));
    
    const checkboxLabel = document.createElement('span');
    checkboxLabel.textContent = task.status === 'completed' ? '完了' : '未完了';
    
    checkbox.appendChild(checkboxInput);
    checkbox.appendChild(checkboxLabel);
    
    // アクションボタン
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    
    // 編集ボタン
    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-edit btn-small';
    editBtn.textContent = '編集';
    editBtn.addEventListener('click', () => openEditTaskModal(task));
    
    // 削除ボタン
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger btn-small';
    deleteBtn.textContent = '削除';
    deleteBtn.addEventListener('click', () => deleteTask(task));
    
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    
    footer.appendChild(checkbox);
    footer.appendChild(actions);
    
    // カードに要素を追加
    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(footer);
    
    return card;
}

// ========================================
// ユーティリティ関数
// ========================================

/**
 * ローディングインジケーターの表示/非表示
 * @param {boolean} show - 表示する場合true
 */
function showLoading(show) {
    if (show) {
        elements.loading.classList.add('show');
    } else {
        elements.loading.classList.remove('show');
    }
}

/**
 * 通知メッセージを表示
 * @param {string} message - 表示するメッセージ
 * @param {string} type - メッセージタイプ (success, error, info)
 */
function showNotification(message, type = 'info') {
    const notification = elements.notification;
    
    // 既存のクラスをクリア
    notification.className = 'notification';
    
    // 新しいクラスとメッセージを設定
    notification.classList.add(type, 'show');
    notification.textContent = message;
    
    // 3秒後に非表示
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

console.log('アプリケーションの準備が完了しました');
