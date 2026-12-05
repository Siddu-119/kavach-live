import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KAVACH_SYSTEM_INSTRUCTION,
  THREAT_LEVELS,
  validateAndNormalizeAnalysis,
} from '../src/utils/analysisSchema.js';
import { DEMO_SCENARIOS } from '../src/data/demoScenarios.js';
import { buildGeminiContents } from '../src/utils/geminiPayload.js';
import { buildWhatsAppUrl, normalizeWhatsAppPhone } from '../src/utils/whatsappUtils.js';
import { buildReadAloudScript } from '../src/utils/speechUtils.js';
import { formatFileSize } from '../src/utils/fileUtils.js';
import { analyzeCommunication } from '../src/services/geminiService.js';

test('Demo scenarios cover all 3 required cases and pass strict schema validation', () => {
  assert.equal(DEMO_SCENARIOS.length, 3);

  const byId = Object.fromEntries(DEMO_SCENARIOS.map((s) => [s.id, s]));
  assert.ok(byId['digital-arrest']);
  assert.ok(byId['kyc-otp-freeze']);
  assert.ok(byId['legit-bank-alert']);

  for (const scenario of DEMO_SCENARIOS) {
    const validated = validateAndNormalizeAnalysis(scenario.sampleResult);
    assert.ok(Object.values(THREAT_LEVELS).includes(validated.threat_level));
    assert.ok(validated.risk_score >= 0 && validated.risk_score <= 100);
    assert.ok(validated.scam_type.length > 0);
    assert.ok(validated.headline_action.length > 0);
    assert.ok(Array.isArray(validated.manipulation_tactics));
    assert.ok(validated.reality_check_facts.length > 0);
    assert.ok(validated.family_sos_message.length > 0);
  }

  assert.equal(byId['digital-arrest'].sampleResult.threat_level, THREAT_LEVELS.CRITICAL_SCAM);
  assert.ok(byId['digital-arrest'].sampleResult.headline_action.includes('STOP — HANG UP NOW'));
  assert.equal(byId['kyc-otp-freeze'].sampleResult.threat_level, THREAT_LEVELS.CRITICAL_SCAM);
  assert.ok(byId['kyc-otp-freeze'].sampleResult.headline_action.includes('STOP — HANG UP NOW'));
  assert.equal(byId['legit-bank-alert'].sampleResult.threat_level, THREAT_LEVELS.SAFE);
});

test('validateAndNormalizeAnalysis handles fenced JSON and rejects malformed responses', () => {
  const fencedJson = '```json\n' + JSON.stringify(DEMO_SCENARIOS[0].sampleResult) + '\n```';
  const parsed = validateAndNormalizeAnalysis(fencedJson);
  assert.equal(parsed.threat_level, THREAT_LEVELS.CRITICAL_SCAM);
  assert.equal(parsed.risk_score, 98);

  assert.throws(() => validateAndNormalizeAnalysis('not valid json at all'), /not valid JSON/i);
  assert.throws(() => validateAndNormalizeAnalysis('{"risk_score": 50}'), /missing a valid threat level/i);
  assert.throws(
    () => validateAndNormalizeAnalysis(JSON.stringify({ threat_level: 'UNKNOWN', risk_score: 10 })),
    /missing a valid threat level/i
  );
  assert.throws(
    () => validateAndNormalizeAnalysis(JSON.stringify({ threat_level: 'SAFE', risk_score: 'abc' })),
    /missing a valid risk score/i
  );
});

test('validateAndNormalizeAnalysis enforces STOP — HANG UP NOW for critical scams', () => {
  const result = validateAndNormalizeAnalysis({
    threat_level: 'CRITICAL_SCAM',
    risk_score: 91,
    scam_type: 'Fake CBI Arrest Call',
    headline_action: 'Disconnect the call immediately.',
    manipulation_tactics: ['Caller claims to be from CBI'],
    reality_check_facts: [],
    family_sos_message: 'Help me verify this call.',
  });

  assert.ok(result.headline_action.startsWith('STOP — HANG UP NOW'));
  assert.equal(result.manipulation_tactics[0].tactic, 'Warning Sign');
  assert.ok(result.reality_check_facts.length >= 1);
});

test('System instruction covers all 7 tactics and forbids keyword-only SAFE classification', () => {
  const requiredConcepts = [
    'Fake authority',
    'Secrecy pressure',
    'Isolation demands',
    'Artificial deadlines',
    'Arrest threats',
    'OTP and payment demands',
    'Screen-sharing coercion',
    'NEVER classify a communication as SAFE solely because suspicious keywords are absent',
  ];

  for (const phrase of requiredConcepts) {
    assert.ok(
      KAVACH_SYSTEM_INSTRUCTION.toLowerCase().includes(phrase.toLowerCase()),
      `Missing required instruction phrase: ${phrase}`
    );
  }
});

test('WhatsApp SOS URL generator encodes message and normalizes 10-digit Indian numbers', () => {
  assert.equal(normalizeWhatsAppPhone('98765 43210'), '919876543210');
  assert.equal(normalizeWhatsAppPhone('+91 98765-43210'), '919876543210');

  const urlWithPhone = buildWhatsAppUrl('Help! Fake police call', '9876543210');
  assert.equal(urlWithPhone, 'https://wa.me/919876543210?text=Help!%20Fake%20police%20call');

  const urlWithoutPhone = buildWhatsAppUrl('Check this message');
  assert.equal(urlWithoutPhone, 'https://wa.me/?text=Check%20this%20message');
});

test('buildGeminiContents constructs multimodal parts for text, image, and audio', () => {
  const parts = buildGeminiContents({
    transcript: 'Stay on video call',
    image: { mimeType: 'image/png', data: 'abc123' },
    audio: { mimeType: 'audio/mpeg', data: 'xyz789' },
  });

  assert.equal(parts.length, 3);
  assert.ok(parts[0].text.includes('Stay on video call'));
  assert.deepEqual(parts[1], { inlineData: { mimeType: 'image/png', data: 'abc123' } });
  assert.deepEqual(parts[2], { inlineData: { mimeType: 'audio/mpeg', data: 'xyz789' } });
});

test('buildReadAloudScript builds a clear spoken summary for elderly users', () => {
  const script = buildReadAloudScript(DEMO_SCENARIOS[0].sampleResult);
  assert.ok(script.includes('Risk score: 98 out of 100'));
  assert.ok(script.includes('STOP — HANG UP NOW'));
  assert.ok(script.includes('Warning signs detected:'));
  assert.ok(script.includes('Important facts to remember:'));
});

test('formatFileSize formats bytes cleanly', () => {
  assert.equal(formatFileSize(0), '0 KB');
  assert.equal(formatFileSize(2048), '2 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');
});

test('analyzeCommunication works in demo mode without API key and rejects custom unconfigured requests honestly', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: false,
    status: 503,
    json: async () => ({ code: 'PROXY_NOT_CONFIGURED', error: 'No key' }),
  });

  try {
    for (const scenario of DEMO_SCENARIOS) {
      const res = await analyzeCommunication({
        transcript: scenario.inputText,
        demoScenario: scenario,
      });
      assert.equal(res.sourceMode, 'demo');
      assert.equal(res.analysis.threat_level, scenario.sampleResult.threat_level);
    }

    await assert.rejects(
      () =>
        analyzeCommunication({
          transcript: 'Custom unknown caller message',
          demoScenario: null,
        }),
      /Live AI analysis needs a configured server proxy/i
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

