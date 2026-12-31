import { Router } from 'express';
import { analyzeRequest } from '../controllers/analyzeController.js';
import { analyzeRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/analyze', analyzeRateLimiter, analyzeRequest);

export default router;
