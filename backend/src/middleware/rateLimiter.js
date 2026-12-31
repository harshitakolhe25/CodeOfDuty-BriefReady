import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

export const analyzeRateLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many analysis requests from this client. Please wait a few minutes and try again.',
      retryable: true,
    },
  },
});
