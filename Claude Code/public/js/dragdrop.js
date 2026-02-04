/**
 * ドラッグ&ドロップ管理
 *
 * HTML5 Drag and Drop API を使用して、
 * タスクカードの象限間移動を実現する。
 */
'use strict';

// eslint-disable-next-line no-unused-vars
const dragdrop = {
  /** ドロップ時のコールバック */
  _onDrop: null,

  /**
   * ドラッグ&ドロップのイベントリスナーを初期化する
   * @param {Function} onDrop - async function(taskId, taskRev, isImportant, isUrgent)
   */
  init(onDrop) {
    this._onDrop = onDrop;

    // 各象限にドロップゾーンイベントを設定
    document.querySelectorAll('.quadrant').forEach((quadrant) => {
      quadrant.addEventListener('dragover', this._handleDragOver);
      quadrant.addEventListener('dragenter', this._handleDragEnter);
      quadrant.addEventListener('dragleave', this._handleDragLeave);
      quadrant.addEventListener('drop', this._handleDrop.bind(this));
    });
  },

  /**
   * タスクカードにドラッグイベントを設定する
   * 新しく描画されたカードに対して呼び出す。
   * @param {HTMLElement} card - タスクカード要素
   */
  enableDrag(card) {
    card.setAttribute('draggable', 'true');

    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', card.dataset.id);
      e.dataTransfer.setData('application/x-rev', card.dataset.rev);
      e.dataTransfer.effectAllowed = 'move';
      // 少し遅延させてからスタイルを適用（即座だとゴーストイメージに影響する）
      requestAnimationFrame(() => {
        card.classList.add('dragging');
      });
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      // 全象限のハイライトを解除
      document.querySelectorAll('.quadrant').forEach((q) => {
        q.classList.remove('drag-over');
      });
    });
  },

  /**
   * dragover ハンドラ — ドロップを許可するために preventDefault する
   * @param {DragEvent} e
   */
  _handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  },

  /**
   * dragenter ハンドラ — ハイライト表示
   * @param {DragEvent} e
   */
  _handleDragEnter(e) {
    e.preventDefault();
    const quadrant = e.currentTarget;
    quadrant.classList.add('drag-over');
  },

  /**
   * dragleave ハンドラ — ハイライト解除
   * @param {DragEvent} e
   */
  _handleDragLeave(e) {
    const quadrant = e.currentTarget;
    // 子要素への移動では解除しない
    if (!quadrant.contains(e.relatedTarget)) {
      quadrant.classList.remove('drag-over');
    }
  },

  /**
   * drop ハンドラ — タスクの象限変更を実行
   * @param {DragEvent} e
   */
  async _handleDrop(e) {
    e.preventDefault();
    const quadrant = e.currentTarget;
    quadrant.classList.remove('drag-over');

    const taskId = e.dataTransfer.getData('text/plain');
    const taskRev = e.dataTransfer.getData('application/x-rev');

    if (!taskId || !taskRev) return;

    const isImportant = quadrant.dataset.important === 'true';
    const isUrgent = quadrant.dataset.urgent === 'true';

    if (this._onDrop) {
      await this._onDrop(taskId, taskRev, isImportant, isUrgent);
    }
  },
};
