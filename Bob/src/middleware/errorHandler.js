/**
 * エラーハンドリングミドルウェア
 * アプリケーション全体のエラーを一元管理する
 */

/**
 * エラーハンドラーミドルウェア
 * @param {Error} err - エラーオブジェクト
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 * @param {Function} next - 次のミドルウェアへ
 */
function errorHandler(err, req, res, next) {
  // エラーログを出力
  console.error('エラーが発生しました:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  // レスポンスが既に送信されている場合はデフォルトのエラーハンドラーに委譲
  if (res.headersSent) {
    return next(err);
  }

  // エラーの種類に応じてレスポンスを返す
  let statusCode = 500;
  let errorResponse = {
    error: {
      message: 'サーバー内部エラーが発生しました',
      code: 'INTERNAL_ERROR',
    },
  };

  // Cloudantエラーの処理
  if (err.status) {
    statusCode = err.status;
    
    switch (err.status) {
      case 404:
        errorResponse = {
          error: {
            message: 'リソースが見つかりません',
            code: 'NOT_FOUND',
          },
        };
        break;
      case 409:
        errorResponse = {
          error: {
            message: 'ドキュメントが他のプロセスで更新されました。再度お試しください。',
            code: 'CONFLICT',
          },
        };
        break;
      case 401:
        errorResponse = {
          error: {
            message: '認証に失敗しました',
            code: 'UNAUTHORIZED',
          },
        };
        break;
      case 403:
        errorResponse = {
          error: {
            message: 'アクセスが拒否されました',
            code: 'FORBIDDEN',
          },
        };
        break;
      default:
        errorResponse = {
          error: {
            message: 'データベースエラーが発生しました',
            code: 'DATABASE_ERROR',
            details: err.message,
          },
        };
    }
  }

  // カスタムエラーの処理
  if (err.code) {
    errorResponse.error.code = err.code;
  }

  if (err.message) {
    errorResponse.error.message = err.message;
  }

  // バリデーションエラーの処理
  if (err.validationErrors) {
    statusCode = 400;
    errorResponse = {
      error: {
        message: '入力値が不正です',
        code: 'VALIDATION_ERROR',
        details: err.validationErrors,
      },
    };
  }

  // 開発環境ではスタックトレースを含める
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
}

/**
 * 404エラーハンドラー
 * 存在しないルートへのアクセスを処理
 * @param {Object} req - Expressリクエストオブジェクト
 * @param {Object} res - Expressレスポンスオブジェクト
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      message: '指定されたエンドポイントが見つかりません',
      code: 'NOT_FOUND',
      path: req.url,
    },
  });
}

/**
 * 非同期エラーをキャッチするラッパー関数
 * @param {Function} fn - 非同期関数
 * @returns {Function} ラップされた関数
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
};

// Made with Bob
