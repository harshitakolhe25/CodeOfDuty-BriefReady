import { config } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
      retryable: false,
    },
  });
}

export function errorHandler(err, req, res, _next) {
  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON in request body.',
        retryable: false,
      },
    });
  }

  // Handle CORS rejection
  if (err?.message === 'CORS_ORIGIN_BLOCKED') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'CORS_BLOCKED',
        message: 'Request origin is not permitted by CORS policy.',
        retryable: false,
      },
    });
  }

  const statusCode = Number(err?.statusCode) || 500;
  const code = err?.code || 'INTERNAL_ERROR';
  const retryable = Boolean(err?.retryable);
  const message =
    statusCode >= 500 && config.isProduction && !err?.statusCode
      ? 'An unexpected server error occurred. Please try again.'
      : err?.message || 'An unexpected error occurred.';

  if (statusCode >= 500) {
    console.error(`[BriefReady Error] ${code} (${statusCode}):`, err?.message);
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      retryable,
      ...(err?.details ? { details: err.details } : {}),
    },
  });
}
