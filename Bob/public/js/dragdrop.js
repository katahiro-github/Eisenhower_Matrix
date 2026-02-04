/**
 * ドラッグ&ドロップモジュール
 * タスクカードのドラッグ&ドロップ機能を実装
 */

const DragDrop = (() => {
  let draggedElement = null;
  let draggedTodoId = null;
  let sourceQuadrant = null;

  /**
   * ドラッグ&ドロップ機能を初期化
   */
  function setupDragAndDrop() {
    // 象限コンテンツにドロップイベントを設定
    for (let i = 1; i <= 4; i++) {
      const quadrantContent = document.getElementById(`quadrant-${i}`);
      if (quadrantContent) {
        quadrantContent.addEventListener('dragover', handleDragOver);
        quadrantContent.addEventListener('drop', handleDrop);
        quadrantContent.addEventListener('dragleave', handleDragLeave);
      }
    }

    // タスクカードにドラッグイベントを設定（イベント委譲）
    document.addEventListener('dragstart', (e) => {
      if (e.target.classList.contains('task-card')) {
        handleDragStart(e);
      }
    });

    document.addEventListener('dragend', (e) => {
      if (e.target.classList.contains('task-card')) {
        handleDragEnd(e);
      }
    });
  }

  /**
   * ドラッグ開始時の処理
   * @param {DragEvent} e - ドラッグイベント
   */
  function handleDragStart(e) {
    draggedElement = e.target;
    draggedTodoId = e.target.dataset.id;
    sourceQuadrant = parseInt(e.target.dataset.quadrant, 10);

    // ドラッグ中のスタイルを適用
    e.target.classList.add('dragging');
    
    // ドラッグデータを設定
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.innerHTML);
  }

  /**
   * ドラッグ終了時の処理
   * @param {DragEvent} e - ドラッグイベント
   */
  function handleDragEnd(e) {
    // ドラッグ中のスタイルを削除
    e.target.classList.remove('dragging');

    // すべての象限からドラッグオーバースタイルを削除
    document.querySelectorAll('.quadrant').forEach(quadrant => {
      quadrant.classList.remove('drag-over');
    });

    // 変数をリセット
    draggedElement = null;
    draggedTodoId = null;
    sourceQuadrant = null;
  }

  /**
   * ドラッグオーバー時の処理
   * @param {DragEvent} e - ドラッグイベント
   */
  function handleDragOver(e) {
    if (e.preventDefault) {
      e.preventDefault(); // ドロップを許可
    }

    e.dataTransfer.dropEffect = 'move';

    // 象限要素を取得（e.currentTargetは.quadrant-content、その親が.quadrant）
    const quadrant = e.currentTarget.parentElement;
    if (quadrant && !quadrant.classList.contains('drag-over')) {
      quadrant.classList.add('drag-over');
    }

    return false;
  }

  /**
   * ドラッグリーブ時の処理
   * @param {DragEvent} e - ドラッグイベント
   */
  function handleDragLeave(e) {
    // 象限要素を取得（e.currentTargetは.quadrant-content、その親が.quadrant）
    const quadrant = e.currentTarget.parentElement;
    if (quadrant) {
      quadrant.classList.remove('drag-over');
    }
  }

  /**
   * ドロップ時の処理
   * @param {DragEvent} e - ドラッグイベント
   */
  async function handleDrop(e) {
    if (e.stopPropagation) {
      e.stopPropagation(); // リダイレクトを防止
    }
    
    if (e.preventDefault) {
      e.preventDefault();
    }

    // ドロップ先の象限要素を取得
    // e.currentTargetは.quadrant-contentなので、その親の.quadrantを取得
    const quadrantContent = e.currentTarget;
    const quadrant = quadrantContent.parentElement;
    
    // ドラッグオーバースタイルを削除
    if (quadrant) {
      quadrant.classList.remove('drag-over');
    }

    // ドロップ先の象限番号を取得
    const targetQuadrant = parseInt(quadrant.dataset.quadrant, 10);
    
    // 象限番号が取得できない場合はエラー
    if (!targetQuadrant || isNaN(targetQuadrant)) {
      console.error('ドロップ先の象限が特定できません');
      return false;
    }

    // 同じ象限にドロップした場合は何もしない
    if (sourceQuadrant === targetQuadrant) {
      return false;
    }

    try {
      // ローディング表示
      UI.showLoading();

      // APIでタスクの象限を更新
      await API.moveTodoToQuadrant(draggedTodoId, targetQuadrant);

      // タスク一覧を再読み込み
      await window.loadTodos();

      // 成功メッセージを表示
      UI.showToast(`タスクを第${targetQuadrant}象限に移動しました`, 'success');
    } catch (error) {
      console.error('タスクの移動に失敗しました:', error);
      UI.showToast('タスクの移動に失敗しました', 'error');
      
      // エラー時はタスク一覧を再読み込みして元に戻す
      await window.loadTodos();
    } finally {
      UI.hideLoading();
    }

    return false;
  }

  /**
   * タスクカードにドラッグ可能属性を設定
   * モバイルデバイスではドラッグを無効化
   */
  function updateDraggableState() {
    const isMobile = window.innerWidth <= 767;
    const taskCards = document.querySelectorAll('.task-card');
    
    taskCards.forEach(card => {
      if (isMobile) {
        card.setAttribute('draggable', 'false');
        card.style.cursor = 'default';
      } else {
        card.setAttribute('draggable', 'true');
        card.style.cursor = 'move';
      }
    });
  }

  // 公開API
  return {
    setupDragAndDrop,
    updateDraggableState,
  };
})();

// Made with Bob
