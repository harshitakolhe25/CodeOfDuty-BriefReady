import { GoogleGenerativeAI } from '@google/generative-ai';
import { config, hasGeminiKey } from '../config/env.js';
import {
  FULL_ANALYSIS_SCHEMA,
  SECTION_REGENERATION_SCHEMA,
} from '../prompts/analysisSchema.js';
import {
  SYSTEM_INSTRUCTION,
  buildFullAnalysisPrompt,
  buildSectionRegenerationPrompt,
} from '../prompts/analysisPrompt.js';
import { createAIError, createConfigError } from '../utils/errors.js';

let cachedClient = null;
let cachedKey = null;

function getGeminiClient() {
  if (!hasGeminiKey()) {
    throw createConfigError(
      'Google Gemini API key is not configured on the server. Add GEMINI_API_KEY to backend/.env and restart the backend.'
    );
  }
  if (!cachedClient || cachedKey !== config.geminiApiKey) {
    cachedClient = new GoogleGenerativeAI(config.geminiApiKey);
    cachedKey = config.geminiApiKey;
  }
  return cachedClient;
}

function safeParseJson(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw createAIError('Gemini returned an empty response. Please try again.', {
      code: 'AI_EMPTY_RESPONSE',
      retryable: true,
    });
  }

  let cleaned = rawText.trim();
  // Strip accidental markdown code fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Attempt extracting outermost JSON object
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        // Fall through to structured error
      }
    }
    throw createAIError(
      'The AI returned malformed structured output that could not be verified. Please retry the analysis.',
      {
        code: 'AI_MALFORMED_JSON',
        retryable: true,
      }
    );
  }
}

function mapGeminiError(err) {
  if (err?.code && err?.statusCode) {
    return err;
  }

  const msg = String(err?.message || '').toLowerCase();
  const status = err?.status || err?.statusCode || 0;

  if (status === 401 || status === 403 || msg.includes('api key not valid') || msg.includes('api_key_invalid')) {
    return createAIError(
      'The configured Gemini API key was rejected by Google. Verify GEMINI_API_KEY in backend/.env.',
      { statusCode: 502, code: 'AI_AUTH_FAILED', retryable: false }
    );
  }

  if (status === 429 || msg.includes('quota') || msg.includes('rate limit') || msg.includes('resource_exhausted')) {
    return createAIError(
      'Gemini API rate limit or quota was reached. Please wait a moment and retry.',
      { statusCode: 429, code: 'AI_RATE_LIMITED', retryable: true }
    );
  }

  if (msg.includes('timeout') || msg.includes('aborted')) {
    return createAIError(
      'The analysis took too long and timed out. Please retry — shorter prompts complete faster.',
      { statusCode: 504, code: 'AI_TIMEOUT', retryable: true }
    );
  }

  if (msg.includes('fetch failed') || msg.includes('enotfound') || msg.includes('econnreset')) {
    return createAIError(
      'Unable to reach the Google Gemini API from the backend server. Check your internet connection and retry.',
      { statusCode: 503, code: 'AI_NETWORK_ERROR', retryable: true }
    );
  }

  if (status === 404 || msg.includes('no longer available') || msg.includes('not found')) {
    return createAIError(
      `Configured Gemini model "${config.geminiModel}" is unavailable. Set GEMINI_MODEL to a supported model such as gemini-3.5-flash-lite in backend/.env.`,
      { statusCode: 502, code: 'AI_MODEL_UNAVAILABLE', retryable: false }
    );
  }

  return createAIError(
    'BriefReady encountered an error while communicating with Gemini. Please try again.',
    { statusCode: 502, code: 'AI_SERVICE_ERROR', retryable: true }
  );
}

async function generateStructured({ userPrompt, responseSchema, maxOutputTokens = 8192 }) {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: config.geminiModel,
    systemInstruction: SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.2,
      topP: 0.85,
      maxOutputTokens,
      responseMimeType: 'application/json',
      responseSchema,
    },
  });

  const maxAttempts = 2;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    let timeoutId;
    try {
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error('Gemini request timeout'));
        }, config.geminiTimeoutMs);
      });

      const result = await Promise.race([model.generateContent(userPrompt), timeoutPromise]);
      clearTimeout(timeoutId);

      const text = result?.response?.text?.();
      return safeParseJson(text);
    } catch (err) {
      clearTimeout(timeoutId);
      const mapped = mapGeminiError(err);
      lastError = mapped;

      const isTransient =
        mapped.retryable &&
        (mapped.code === 'AI_SERVICE_ERROR' ||
          mapped.code === 'AI_NETWORK_ERROR' ||
          mapped.code === 'AI_MALFORMED_JSON');

      if (!isTransient || attempt === maxAttempts) {
        throw mapped;
      }

      // Brief backoff before single automatic retry
      await new Promise((resolve) => setTimeout(resolve, 900 * attempt));
    }
  }

  throw lastError;
}

export async function runFullGeminiAnalysis(clientRequest, projectHint = '') {
  const userPrompt = buildFullAnalysisPrompt(clientRequest, projectHint);
  return generateStructured({
    userPrompt,
    responseSchema: FULL_ANALYSIS_SCHEMA,
    maxOutputTokens: 8192,
  });
}

export async function runSectionRegeneration({ clientRequest, section, currentContext }) {
  const userPrompt = buildSectionRegenerationPrompt({
    clientRequest,
    section,
    currentContext,
  });
  return generateStructured({
    userPrompt,
    responseSchema: SECTION_REGENERATION_SCHEMA,
    maxOutputTokens: 2048,
  });
}
