import { GoogleGenAI } from '@google/genai';
import { validateAndNormalizeAnalysis } from '../utils/analysisSchema.js';
import {
  buildGeminiConfig,
  buildGeminiContents,
  DEFAULT_GEMINI_MODEL,
} from '../utils/geminiPayload.js';

const HEALTH_TIMEOUT_MS = 5000;
const ANALYZE_TIMEOUT_MS = 30000;

async function fetchWithTimeout(url, options = {}, timeoutMs = ANALYZE_TIMEOUT_MS) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutErr = new Error('Request timed out while waiting for AI analysis. Please try again.');
      timeoutErr.code = 'REQUEST_TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Checks whether the server-side Gemini proxy is running and configured.
 */
export async function checkProxyStatus() {
  try {
    const response = await fetchWithTimeout(
      '/api/health',
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      },
      HEALTH_TIMEOUT_MS
    );
    if (!response.ok) {
      return { reachable: false, proxyConfigured: false, model: DEFAULT_GEMINI_MODEL };
    }
    const data = await response.json();
    return {
      reachable: true,
      proxyConfigured: Boolean(data?.proxyConfigured),
      model: data?.model || DEFAULT_GEMINI_MODEL,
    };
  } catch {
    return { reachable: false, proxyConfigured: false, model: DEFAULT_GEMINI_MODEL };
  }
}

/**
 * Analyzes suspicious communication using:
 * 1) Server-side proxy (/api/analyze) if configured
 * 2) Temporary user-supplied browser key (prototype-only, never persisted)
 * 3) Deterministic sample results ONLY for built-in demo scenarios when API is unavailable
 */
export async function analyzeCommunication({
  transcript = '',
  image = null,
  audio = null,
  temporaryApiKey = '',
  demoScenario = null,
  preferProxy = true,
  timeoutMs = ANALYZE_TIMEOUT_MS,
}) {
  const cleanKey = typeof temporaryApiKey === 'string' ? temporaryApiKey.trim() : '';
  let proxyFailureNotice = '';

  // Try server-side proxy first when enabled
  if (preferProxy) {
    try {
      const response = await fetchWithTimeout(
        '/api/analyze',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript, image, audio }),
        },
        timeoutMs
      );

      if (response.ok) {
        const payload = await response.json();
        const analysis = validateAndNormalizeAnalysis(payload?.analysis);
        return {
          analysis,
          sourceMode: 'server-proxy',
          model: payload?.model || DEFAULT_GEMINI_MODEL,
          notice: 'Analyzed securely via server-side Gemini proxy.',
        };
      }

      const errorData = await response.json().catch(() => ({}));
      const serverMsg = errorData?.error || `Server analysis failed (HTTP ${response.status}).`;

      if (response.status !== 503 && response.status !== 404) {
        proxyFailureNotice = serverMsg;
        if (!cleanKey && !demoScenario) {
          throw new Error(serverMsg);
        }
      }
    } catch (err) {
      if (err?.code === 'REQUEST_TIMEOUT') {
        proxyFailureNotice = err.message;
        if (!cleanKey && !demoScenario) {
          throw err;
        }
      } else if (!cleanKey && !demoScenario && err?.name !== 'TypeError') {
        throw err;
      }
    }
  }

  // Try temporary browser-supplied API key (explicit prototype-only mode)
  if (cleanKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: cleanKey });
      const response = await ai.models.generateContent({
        model: DEFAULT_GEMINI_MODEL,
        contents: buildGeminiContents({ transcript, image, audio }),
        config: buildGeminiConfig(),
      });

      const analysis = validateAndNormalizeAnalysis(response?.text);
      return {
        analysis,
        sourceMode: 'temporary-key',
        model: DEFAULT_GEMINI_MODEL,
        notice:
          'Analyzed using your temporary browser API key (prototype testing mode — key is kept in memory only).',
      };
    } catch (err) {
      if (demoScenario?.sampleResult) {
        const analysis = validateAndNormalizeAnalysis(demoScenario.sampleResult);
        return {
          analysis,
          sourceMode: 'demo-fallback',
          model: 'offline-demo-sample',
          notice: `Live Gemini API call failed (${err instanceof Error ? err.message : 'Network/API error'}). Showing the verified deterministic result for this demo scenario.`,
        };
      }
      throw new Error(
        err instanceof Error
          ? `Gemini API error: ${err.message}`
          : 'Unable to reach Google Gemini API with the provided temporary key.'
      );
    }
  }

  // Demo scenario deterministic fallback when Gemini API is unavailable
  if (demoScenario?.sampleResult) {
    const analysis = validateAndNormalizeAnalysis(demoScenario.sampleResult);
    return {
      analysis,
      sourceMode: proxyFailureNotice ? 'demo-fallback' : 'demo',
      model: 'offline-demo-sample',
      notice: proxyFailureNotice
        ? `Live Gemini proxy check could not complete (${proxyFailureNotice}). Showing the verified deterministic result for this demo scenario.`
        : 'Demo Mode active (no API key required). Showing verified sample analysis for this scenario.',
    };
  }

  throw new Error(
    'Live AI analysis needs a configured server proxy or a temporary Gemini API key in Prototype Settings. You can test all 3 built-in Demo Scenarios immediately without any API key.'
  );
}
