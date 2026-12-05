import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../server/index.js';
import { DEMO_SCENARIOS } from '../src/data/demoScenarios.js';
import { analyzeCommunication } from '../src/services/geminiService.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
  });
}

test('Express proxy health and missing-key/empty-input errors behave safely', async () => {
  const app = createApp({
    getApiKey: () => '',
    getModel: () => 'gemini-3.5-flash-lite',
  });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.deepEqual(healthJson, {
      ok: true,
      proxyConfigured: false,
      model: 'gemini-3.5-flash-lite',
    });

    const missingKeyRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Test message' }),
    });
    assert.equal(missingKeyRes.status, 503);
    const missingKeyJson = await missingKeyRes.json();
    assert.equal(missingKeyJson.code, 'PROXY_NOT_CONFIGURED');
  } finally {
    server.close();
  }
});

test('Express proxy respects GEMINI_MODEL override from environment', async () => {
  const previousModel = process.env.GEMINI_MODEL;
  try {
    delete process.env.GEMINI_MODEL;
    const defaultApp = createApp({ getApiKey: () => '' });
    const defaultSrv = await startTestServer(defaultApp);
    try {
      const res = await fetch(`${defaultSrv.baseUrl}/api/health`);
      const data = await res.json();
      assert.equal(data.model, 'gemini-3.5-flash-lite');
    } finally {
      defaultSrv.server.close();
    }

    process.env.GEMINI_MODEL = 'gemini-custom-override';
    const overrideApp = createApp({ getApiKey: () => '' });
    const overrideSrv = await startTestServer(overrideApp);
    try {
      const res = await fetch(`${overrideSrv.baseUrl}/api/health`);
      const data = await res.json();
      assert.equal(data.model, 'gemini-custom-override');
    } finally {
      overrideSrv.server.close();
    }
  } finally {
    if (previousModel === undefined) {
      delete process.env.GEMINI_MODEL;
    } else {
      process.env.GEMINI_MODEL = previousModel;
    }
  }
});

test('Express proxy handles configured health, valid schema, malformed AI JSON, redacted errors, and timeouts', async () => {
  const fakeSecret = 'TEST_DUMMY_SECRET_TOKEN_XYZ';
  let scenarioMode = 'valid';

  const app = createApp({
    getApiKey: () => fakeSecret,
    timeoutMs: 80,
    createAiClient: () => ({
      models: {
        generateContent: async () => {
          if (scenarioMode === 'valid') {
            return { text: JSON.stringify(DEMO_SCENARIOS[0].sampleResult) };
          }
          if (scenarioMode === 'malformed') {
            return { text: '{broken json' };
          }
          if (scenarioMode === 'leak-error') {
            throw new Error(`Invalid key ${fakeSecret} rejected`);
          }
          if (scenarioMode === 'timeout') {
            await new Promise((r) => setTimeout(r, 250));
            return { text: JSON.stringify(DEMO_SCENARIOS[0].sampleResult) };
          }
          return { text: '' };
        },
      },
    }),
  });

  const { server, baseUrl } = await startTestServer(app);

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.proxyConfigured, true);

    const emptyRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: '   ' }),
    });
    assert.equal(emptyRes.status, 400);
    assert.equal((await emptyRes.json()).code, 'EMPTY_INPUT');

    scenarioMode = 'valid';
    const validRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Fake Mumbai Police Digital Arrest call' }),
    });
    assert.equal(validRes.status, 200);
    const validJson = await validRes.json();
    assert.equal(validJson.sourceMode, 'server-proxy');
    assert.equal(validJson.analysis.threat_level, 'CRITICAL_SCAM');

    scenarioMode = 'malformed';
    const malformedRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Test' }),
    });
    assert.equal(malformedRes.status, 502);
    assert.equal((await malformedRes.json()).code, 'GEMINI_ANALYSIS_FAILED');

    scenarioMode = 'leak-error';
    const leakRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Test' }),
    });
    assert.equal(leakRes.status, 502);
    const leakJson = await leakRes.json();
    assert.ok(!leakJson.error.includes(fakeSecret));
    assert.ok(leakJson.error.includes('[REDACTED]'));

    scenarioMode = 'timeout';
    const timeoutRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Test' }),
    });
    assert.equal(timeoutRes.status, 504);
    assert.equal((await timeoutRes.json()).code, 'GEMINI_TIMEOUT');
  } finally {
    server.close();
  }
});

test('analyzeCommunication handles proxy timeout and 502 with demo fallback vs custom error', async () => {
  const originalFetch = globalThis.fetch;

  try {
    // 1. Proxy 502 on custom text throws cleanly
    globalThis.fetch = async () => ({
      ok: false,
      status: 502,
      json: async () => ({ error: 'Upstream Gemini error' }),
    });

    await assert.rejects(
      () => analyzeCommunication({ transcript: 'Custom input', preferProxy: true }),
      /Upstream Gemini error/
    );

    // 2. Proxy 502 on demo scenario falls back deterministically
    const fallbackRes = await analyzeCommunication({
      transcript: DEMO_SCENARIOS[0].inputText,
      demoScenario: DEMO_SCENARIOS[0],
      preferProxy: true,
    });
    assert.equal(fallbackRes.sourceMode, 'demo-fallback');
    assert.equal(fallbackRes.analysis.threat_level, 'CRITICAL_SCAM');

    // 3. Client-side AbortController timeout throws clear message on custom text
    globalThis.fetch = (_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => {
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      });

    await assert.rejects(
      () =>
        analyzeCommunication({
          transcript: 'Custom input',
          preferProxy: true,
          timeoutMs: 30,
        }),
      /Request timed out/
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
