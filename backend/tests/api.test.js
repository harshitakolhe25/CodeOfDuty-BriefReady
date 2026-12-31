import assert from 'node:assert/strict';
import express from 'express';
import cors from 'cors';
import healthRoutes from '../src/routes/healthRoutes.js';
import analyzeRoutes from '../src/routes/analyzeRoutes.js';
import { errorHandler, notFoundHandler } from '../src/middleware/errorHandler.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use('/api', healthRoutes);
app.use('/api', analyzeRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

const server = await new Promise((resolve) => {
  const s = app.listen(0, '127.0.0.1', () => resolve(s));
});

const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;
let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`PASS  ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL  ${name}: ${err.message}`);
    failed += 1;
  }
}

try {
  await test('GET /api/health returns 200 and structured status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'briefready-api');
    assert.equal(body.ai.provider, 'google-gemini');
    assert.equal(typeof body.ai.configured, 'boolean');
  });

  await test('POST /api/analyze rejects empty body with 400', async () => {
    const res = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientRequest: '' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  await test('POST /api/analyze rejects very short input with 400', async () => {
    const res = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientRequest: 'Build app' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  await test('POST /api/analyze rejects malformed JSON with 400', async () => {
    const res = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error.code, 'INVALID_JSON');
  });

  await test('POST /api/analyze gracefully guards missing GEMINI_API_KEY with 503', async () => {
    const res = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientRequest:
          'Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks.',
      }),
    });
    const body = await res.json();
    // If key IS configured in env, accept live 200; otherwise strictly expect 503 AI_CONFIG_MISSING
    if (res.status === 503) {
      assert.equal(body.error.code, 'AI_CONFIG_MISSING');
    } else {
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
    }
  });

  await test('GET /api/unknown returns 404 structured JSON', async () => {
    const res = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error.code, 'NOT_FOUND');
  });
} finally {
  server.close();
}

console.log(`\nAPI Smoke Summary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
