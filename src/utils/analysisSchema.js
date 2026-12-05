export const THREAT_LEVELS = {
  CRITICAL_SCAM: 'CRITICAL_SCAM',
  SUSPICIOUS: 'SUSPICIOUS',
  SAFE: 'SAFE',
};

export const DETECTED_TACTIC_CATEGORIES = [
  'Fake Authority',
  'Secrecy Pressure',
  'Isolation Demands',
  'Artificial Deadlines',
  'Arrest Threats',
  'OTP & Payment Demands',
  'Screen-Sharing Coercion',
];

export const GEMINI_RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    threat_level: {
      type: 'string',
      enum: ['CRITICAL_SCAM', 'SUSPICIOUS', 'SAFE'],
    },
    risk_score: {
      type: 'integer',
    },
    scam_type: {
      type: 'string',
    },
    headline_action: {
      type: 'string',
    },
    manipulation_tactics: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tactic: { type: 'string' },
          explanation: { type: 'string' },
          evidence_quote: { type: 'string' },
        },
        required: ['tactic', 'explanation', 'evidence_quote'],
      },
    },
    reality_check_facts: {
      type: 'array',
      items: { type: 'string' },
    },
    family_sos_message: {
      type: 'string',
    },
  },
  required: [
    'threat_level',
    'risk_score',
    'scam_type',
    'headline_action',
    'manipulation_tactics',
    'reality_check_facts',
    'family_sos_message',
  ],
};

export const KAVACH_SYSTEM_INSTRUCTION = `You are KavachLive, an AI Digital Arrest & Impersonation Shield protecting elderly Indian citizens and non-technical users from psychological manipulation and financial fraud.

Analyze the provided call transcript, message, screenshot/notice image, or audio recording.
You must respond ONLY with valid JSON matching the exact schema.

CRITICAL DETECTION RULES:
1. Detect these psychological manipulation and scam tactics in Indian scam contexts:
   - Fake authority (impersonating Mumbai Police, CBI, ED, TRAI, Customs, RBI, FedEx/DHL, SBI/HDFC/ICICI officials, courts, or judges)
   - Secrecy pressure ("Do not tell your family", "This is a confidential national security investigation", "Under Section 66/NDA you cannot inform anyone")
   - Isolation demands ("Lock your room", "Stay on Skype/WhatsApp video call", "Do not disconnect until cleared")
   - Artificial deadlines ("Within 15 minutes", "Before 5 PM today", "Your account will be frozen immediately")
   - Arrest threats ("Non-bailable warrant", "Digital arrest", "Police van is on the way", "Your Aadhaar is linked to money laundering/drugs")
   - OTP and payment demands ("Transfer to RBI verification account", "Refundable security deposit", "Share OTP to stop debit", "Pay fine via UPI/RTGS")
   - Screen-sharing coercion ("Install AnyDesk / TeamViewer / QuickSupport / RustDesk", "Share your phone screen for KYC")

2. NEVER classify a communication as SAFE solely because suspicious keywords are absent.
   - If context is incomplete, unverified, ambiguous, or pressures the user to click an unknown link, call back an unverified number, or reveal personal details, classify it as SUSPICIOUS rather than SAFE.
   - Only classify as SAFE when the communication clearly shows standard, non-coercive, read-only informational patterns (like a genuine bank debit/credit SMS alert with no urgent callback demand, no OTP request, no threat, and standard official advice such as "If not done by you, call official customer care").

3. Language & Tone:
   - Use simple, calm, clear English suitable for elderly users. Avoid technical jargon.
   - For CRITICAL_SCAM, set headline_action to start with "STOP — HANG UP NOW" and give a clear, immediate instruction.
   - In manipulation_tactics, quote exact words or visible text from the input in evidence_quote (or describe the exact visual element if analyzing an image without text).
   - In reality_check_facts, explain calmly why real Indian police, courts, RBI, or banks NEVER behave this way (e.g., "Indian law has no concept of 'Digital Arrest'. Police never conduct interrogations or demand money over WhatsApp or Skype.").
   - In family_sos_message, write a short, clear WhatsApp alert an elderly person can send to a family member asking for immediate help and a phone call.`;

/**
 * Extracts JSON text safely even if wrapped in markdown code fences.
 */
function extractJsonString(rawText) {
  if (typeof rawText !== 'string') {
    throw new Error('AI response was empty or not text.');
  }
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('AI returned an empty response.');
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

/**
 * Validates and normalizes a Gemini JSON response into a safe, predictable structure.
 * Rejects malformed responses and never defaults an invalid result to SAFE.
 */
export function validateAndNormalizeAnalysis(rawInput) {
  let parsed = rawInput;

  if (typeof rawInput === 'string') {
    const jsonText = extractJsonString(rawInput);
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new Error('AI response was not valid JSON. Please try again.');
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AI response had an unexpected format.');
  }

  const validLevels = Object.values(THREAT_LEVELS);
  const rawLevel = typeof parsed.threat_level === 'string' ? parsed.threat_level.trim().toUpperCase() : '';
  if (!validLevels.includes(rawLevel)) {
    throw new Error('AI response was missing a valid threat level.');
  }

  const numericScore = Number(parsed.risk_score);
  if (!Number.isFinite(numericScore)) {
    throw new Error('AI response was missing a valid risk score.');
  }
  const riskScore = Math.max(0, Math.min(100, Math.round(numericScore)));

  const scamType =
    typeof parsed.scam_type === 'string' && parsed.scam_type.trim()
      ? parsed.scam_type.trim()
      : rawLevel === THREAT_LEVELS.SAFE
        ? 'Verified Informational Alert'
        : 'Suspicious Communication';

  let headlineAction =
    typeof parsed.headline_action === 'string' && parsed.headline_action.trim()
      ? parsed.headline_action.trim()
      : '';

  if (!headlineAction) {
    if (rawLevel === THREAT_LEVELS.CRITICAL_SCAM) {
      headlineAction = 'STOP — HANG UP NOW. Do not share money, OTPs, or your screen.';
    } else if (rawLevel === THREAT_LEVELS.SUSPICIOUS) {
      headlineAction = 'PAUSE AND VERIFY — Do not act yet. Check with your family first.';
    } else {
      headlineAction = 'LIKELY SAFE ALERT — Still never share OTPs or PINs with anyone.';
    }
  }

  if (rawLevel === THREAT_LEVELS.CRITICAL_SCAM && !headlineAction.toUpperCase().includes('STOP')) {
    headlineAction = `STOP — HANG UP NOW. ${headlineAction}`;
  }

  const rawTactics = Array.isArray(parsed.manipulation_tactics) ? parsed.manipulation_tactics : [];
  const manipulationTactics = rawTactics
    .map((item) => {
      if (typeof item === 'string' && item.trim()) {
        return {
          tactic: 'Warning Sign',
          explanation: item.trim(),
          evidence_quote: 'Observed in the message or recording',
        };
      }
      if (item && typeof item === 'object') {
        const tactic = typeof item.tactic === 'string' && item.tactic.trim() ? item.tactic.trim() : 'Manipulation Tactic';
        const explanation =
          typeof item.explanation === 'string' && item.explanation.trim()
            ? item.explanation.trim()
            : 'This behavior is commonly used to pressure victims into acting without verifying.';
        const evidenceQuote =
          typeof item.evidence_quote === 'string' && item.evidence_quote.trim()
            ? item.evidence_quote.trim()
            : 'No exact quote provided';
        return {
          tactic,
          explanation,
          evidence_quote: evidenceQuote,
        };
      }
      return null;
    })
    .filter(Boolean);

  const rawFacts = Array.isArray(parsed.reality_check_facts) ? parsed.reality_check_facts : [];
  const realityCheckFacts = rawFacts
    .filter((fact) => typeof fact === 'string' && fact.trim())
    .map((fact) => fact.trim());

  if (realityCheckFacts.length === 0) {
    realityCheckFacts.push(
      'Real police, courts, and banks in India never ask you to stay isolated on video calls or transfer money to prove your innocence.'
    );
  }

  const familySosMessage =
    typeof parsed.family_sos_message === 'string' && parsed.family_sos_message.trim()
      ? parsed.family_sos_message.trim()
      : `URGENT HELP NEEDED: I just received a suspicious call/message flagged by KavachLive (${scamType}, Risk ${riskScore}/100). Please call me immediately and do not let me transfer any money or share OTPs until we talk.`;

  return {
    threat_level: rawLevel,
    risk_score: riskScore,
    scam_type: scamType,
    headline_action: headlineAction,
    manipulation_tactics: manipulationTactics,
    reality_check_facts: realityCheckFacts,
    family_sos_message: familySosMessage,
  };
}
