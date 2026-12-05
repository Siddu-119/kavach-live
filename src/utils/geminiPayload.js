import { GEMINI_RESPONSE_JSON_SCHEMA, KAVACH_SYSTEM_INSTRUCTION } from './analysisSchema.js';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

/**
 * Builds multimodal contents array for @google/genai generateContent.
 */
export function buildGeminiContents({ transcript = '', image = null, audio = null }) {
  const parts = [];

  const cleanText = typeof transcript === 'string' ? transcript.trim() : '';
  const contextLines = [
    'Analyze the following communication for Digital Arrest, impersonation, financial coercion, or social engineering scams targeting elderly Indian citizens.',
  ];

  if (cleanText) {
    contextLines.push(`\n--- TRANSCRIPT / MESSAGE TEXT ---\n${cleanText}`);
  } else {
    contextLines.push('\nNo typed transcript was provided. Analyze the attached screenshot/notice image and/or audio recording carefully.');
  }

  if (image?.data && image?.mimeType) {
    contextLines.push(
      '\nAn image (screenshot, notice, or message) is attached. Inspect all visible text, logos, seals, URLs, phone numbers, and formatting for impersonation or scam cues.'
    );
  }

  if (audio?.data && audio?.mimeType) {
    contextLines.push(
      '\nAn audio recording is attached. Listen carefully to spoken claims, tone, threats, secrecy demands, OTP requests, and background cues.'
    );
  }

  parts.push({ text: contextLines.join('\n') });

  if (image?.data && image?.mimeType) {
    parts.push({
      inlineData: {
        mimeType: image.mimeType,
        data: image.data,
      },
    });
  }

  if (audio?.data && audio?.mimeType) {
    parts.push({
      inlineData: {
        mimeType: audio.mimeType,
        data: audio.data,
      },
    });
  }

  return parts;
}

export function buildGeminiConfig() {
  return {
    systemInstruction: KAVACH_SYSTEM_INSTRUCTION,
    responseMimeType: 'application/json',
    responseSchema: GEMINI_RESPONSE_JSON_SCHEMA,
    temperature: 0.1,
  };
}
