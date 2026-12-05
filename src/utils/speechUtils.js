export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function buildReadAloudScript(analysis) {
  if (!analysis) return '';
  const parts = [
    `KavachLive Safety Alert. Risk score: ${analysis.risk_score} out of 100.`,
    analysis.headline_action,
  ];

  if (Array.isArray(analysis.manipulation_tactics) && analysis.manipulation_tactics.length > 0) {
    parts.push('Warning signs detected:');
    analysis.manipulation_tactics.slice(0, 3).forEach((item) => {
      parts.push(`${item.tactic}. ${item.explanation}`);
    });
  }

  if (Array.isArray(analysis.reality_check_facts) && analysis.reality_check_facts.length > 0) {
    parts.push('Important facts to remember:');
    analysis.reality_check_facts.slice(0, 3).forEach((fact) => {
      parts.push(fact);
    });
  }

  return parts.join(' ');
}

let activeUtteranceId = 0;

export function speakAnalysis(analysis, { onStart, onEnd, onError } = {}) {
  if (!isSpeechSynthesisSupported()) {
    onError?.('Read Aloud is not supported in this browser.');
    return false;
  }

  activeUtteranceId += 1;
  const currentId = activeUtteranceId;

  window.speechSynthesis.cancel();
  const text = buildReadAloudScript(analysis);
  if (!text) return false;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-IN';
  utterance.rate = 0.92;
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices?.() || [];
  const preferredVoice =
    voices.find((v) => v.lang?.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang?.toLowerCase().startsWith('en'));
  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onstart = () => {
    if (currentId === activeUtteranceId) {
      onStart?.();
    }
  };
  utterance.onend = () => {
    if (currentId === activeUtteranceId) {
      onEnd?.();
    }
  };
  utterance.onerror = (event) => {
    if (currentId !== activeUtteranceId) return;
    if (event?.error === 'canceled' || event?.error === 'interrupted') {
      onEnd?.();
      return;
    }
    onError?.('Unable to play audio in this browser.');
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  activeUtteranceId += 1;
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
