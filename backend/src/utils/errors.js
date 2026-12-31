export class AppError extends Error {
  constructor(message, { statusCode = 500, code = 'INTERNAL_ERROR', retryable = false, details = null } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.retryable = retryable;
    this.details = details;
  }
}

export const createValidationError = (message, details = null) =>
  new AppError(message, {
    statusCode: 400,
    code: 'VALIDATION_ERROR',
    retryable: false,
    details,
  });

export const createConfigError = (message) =>
  new AppError(message, {
    statusCode: 503,
    code: 'AI_CONFIG_MISSING',
    retryable: false,
  });

export const createAIError = (message, { statusCode = 502, code = 'AI_SERVICE_ERROR', retryable = true, details = null } = {}) =>
  new AppError(message, {
    statusCode,
    code,
    retryable,
    details,
  });
