import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { validateAndNormalizeAnalysis } from '../src/utils/analysisSchema.js';
import {
  buildGeminiConfig,
  buildGeminiContents,
  DEFAULT_GEMINI_MODEL,
} from '../src/utils/geminiPayload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');
const envPath = path.join(projectRoot, '.env');

if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath);
  } catch (err) {
    console.warn('[KavachLive] Could not load .env file:', err instanceof Error ? err.message : 'unknown error');
  }
}

const DEFAULT_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS || 25000);

function sanitizeErrorMessage(rawMessage, apiKey) {
  const base = typeof rawMessage === 'string' && rawMessage.trim()
    ? rawMessage.trim()
    : 'Unable to complete Gemini analysis at this moment.';
  if (!apiKey) return base;
  return base.split(apiKey).join('[REDACTED]');
}

async function withTimeout(promise, timeoutMs) {
  let timerId;
  const timeoutPromise = new Promise((_resolve, reject) => {
    timerId = setTimeout(() => {
      const err = new Error('Gemini analysis timed out. Please try again.');
      err.code = 'GEMINI_TIMEOUT';
      reject(err);
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timerId);
  }
}

export function createApp({
  getApiKey = () => process.env.GEMINI_API_KEY?.trim() || '',
  getModel = () => process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  createAiClient = (apiKey) => new GoogleGenAI({ apiKey }),
} = {}) {
  const app = express();

  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    const proxyConfigured = Boolean(getApiKey());
    res.json({
      ok: true,
      proxyConfigured,
      model: getModel(),
    });
  });

  app.post('/api/analyze', async (req, res) => {
    const apiKey = getApiKey();
    const model = getModel();

    if (!apiKey) {
      return res.status(503).json({
        error:
          'Server-side GEMINI_API_KEY is not configured. Set GEMINI_API_KEY on the server, or use Demo Mode / a temporary test key in the browser.',
        code: 'PROXY_NOT_CONFIGURED',
      });
    }

    const { transcript = '', image = null, audio = null } = req.body || {};

    const hasText = typeof transcript === 'string' && transcript.trim().length > 0;
    const hasImage = Boolean(image && typeof image.data === 'string' && image.mimeType);
    const hasAudio = Boolean(audio && typeof audio.data === 'string' && audio.mimeType);

    if (!hasText && !hasImage && !hasAudio) {
      return res.status(400).json({
        error: 'Please provide a call transcript, screenshot image, or audio recording to analyze.',
        code: 'EMPTY_INPUT',
      });
    }

    try {
      const ai = createAiClient(apiKey);
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: buildGeminiContents({ transcript, image, audio }),
          config: buildGeminiConfig(),
        }),
        timeoutMs
      );

      const rawText = response?.text;
      const validated = validateAndNormalizeAnalysis(rawText);

      return res.json({
        analysis: validated,
        model,
        sourceMode: 'server-proxy',
      });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Unable to complete Gemini analysis at this moment.';
      const safeMessage = sanitizeErrorMessage(rawMessage, apiKey);
      console.error('[KavachLive Proxy Error]', safeMessage);

      if (err && err.code === 'GEMINI_TIMEOUT') {
        return res.status(504).json({
          error: safeMessage,
          code: 'GEMINI_TIMEOUT',
        });
      }

      return res.status(502).json({
        error: safeMessage,
        code: 'GEMINI_ANALYSIS_FAILED',
      });
    }
  });

  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const isDirectExecution = Boolean(
  process.argv[1] && path.resolve(process.argv[1]) === __filename
);

if (isDirectExecution) {
  const PORT = Number(process.env.PORT || 3001);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`KavachLive server listening on http://localhost:${PORT}`);
  });
}
