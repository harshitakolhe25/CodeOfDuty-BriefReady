import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config, hasGeminiKey } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import analyzeRoutes from './routes/analyzeRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

// Trust reverse proxy headers in production hosts (Render, Railway, etc.)
if (config.isProduction) {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools like Postman/curl with no Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (config.corsOrigins.includes('*') || config.corsOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error('CORS_ORIGIN_BLOCKED'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
  })
);

app.use(express.json({ limit: '100kb' }));

// Routes (intentionally minimal and focused: /api/health & /api/analyze)
app.use('/api', healthRoutes);
app.use('/api', analyzeRoutes);

// Root info endpoint for convenient deployment checks
app.get('/', (_req, res) => {
  res.json({
    name: 'BriefReady API',
    tagline: "Don't Assume. Analyse. Clarify. Build.",
    endpoints: {
      health: 'GET /api/health',
      analyze: 'POST /api/analyze',
    },
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, '0.0.0.0', () => {
  console.log(
    `[BriefReady API] Running on port ${config.port} (${config.nodeEnv}) | Gemini model: ${config.geminiModel} | API key configured: ${hasGeminiKey()}`
  );
});

export default app;
