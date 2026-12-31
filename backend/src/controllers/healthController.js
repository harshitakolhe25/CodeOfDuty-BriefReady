import { config, hasGeminiKey } from '../config/env.js';

export function getHealth(_req, res) {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'briefready-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    ai: {
      provider: 'google-gemini',
      model: config.geminiModel,
      configured: hasGeminiKey(),
    },
  });
}
