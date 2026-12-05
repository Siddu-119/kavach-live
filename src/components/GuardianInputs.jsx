import { useEffect, useRef, useState } from 'react';
import {
  FileAudio,
  Image as ImageIcon,
  Info,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatFileSize, processAudioUpload, processImageUpload } from '../utils/fileUtils';
import { isSpeechRecognitionSupported } from '../utils/speechUtils';

const INPUT_TABS = [
  { id: 'text', label: 'Type / Paste Message', icon: MessageSquareText },
  { id: 'voice', label: 'Speak Using Mic', icon: Mic },
  { id: 'image', label: 'Upload Screenshot', icon: ImageIcon },
  { id: 'audio', label: 'Upload Audio File', icon: FileAudio },
];

export default function GuardianInputs({
  transcript,
  onTranscriptChange,
  imageFile,
  onImageChange,
  audioFile,
  onAudioChange,
  onAnalyze,
  isAnalyzing,
  onClearAll,
}) {
  const [activeTab, setActiveTab] = useState('text');
  const [micConsentGiven, setMicConsentGiven] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [mediaError, setMediaError] = useState('');
  const recognitionRef = useRef(null);

  const speechSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, []);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop error
      }
    }
    setIsListening(false);
  };

  const startListening = () => {
    setSpeechError('');
    if (!micConsentGiven) {
      setSpeechError('Please tick the microphone consent box first.');
      return;
    }
    if (!speechSupported) {
      setSpeechError(
        'Voice recognition is not supported in this browser. Please type/paste the text or upload an audio file instead.'
      );
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalAccumulated = transcript ? `${transcript.trim()} ` : '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const segment = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalAccumulated += `${segment.trim()} `;
        } else {
          interim += segment;
        }
      }
      onTranscriptChange(`${finalAccumulated}${interim}`.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setSpeechError(
          'Microphone permission was denied. Allow microphone access in your browser settings or type the message instead.'
        );
      } else if (event.error !== 'aborted') {
        setSpeechError(`Microphone stopped (${event.error}). You can continue typing below.`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setSpeechError('Could not start microphone. Please try again or type the text.');
      setIsListening(false);
    }
  };

  const handleImageSelect = async (event) => {
    setMediaError('');
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const processed = await processImageUpload(file);
      onImageChange(processed);
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const handleAudioSelect = async (event) => {
    setMediaError('');
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const processed = await processAudioUpload(file);
      onAudioChange(processed);
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Could not load audio file.');
    }
  };

  const hasAnyInput = Boolean(transcript.trim() || imageFile || audioFile);

  return (
    <section
      aria-labelledby="guardian-input-heading"
      className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-xl dark:border-navy-700 dark:bg-navy-900 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3.5 py-1 text-sm font-bold uppercase tracking-wide text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Guardian Mode
          </span>
          <h1
            id="guardian-input-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            Check a Suspicious Call, Message, or Notice
          </h1>
          <p className="mt-2 max-w-3xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Paste what the caller said, speak into your microphone on speakerphone, or upload a screenshot or saved
            recording. KavachLive checks for fear, secrecy, and fake authority tricks.
          </p>
        </div>

        {hasAnyInput && (
          <button
            type="button"
            onClick={() => {
              stopListening();
              onClearAll();
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-base font-semibold text-slate-700 hover:bg-slate-200 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-200 dark:hover:bg-navy-700"
          >
            <Trash2 className="h-5 w-5" aria-hidden="true" />
            <span>Clear Input</span>
          </button>
        )}
      </div>

      {/* Input Method Tabs */}
      <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4" role="tablist">
        {INPUT_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl border-2 px-4 py-3 text-base font-bold transition ${
                isActive
                  ? 'border-sky-600 bg-sky-600 text-white shadow-md dark:border-sky-400 dark:bg-sky-500 dark:text-navy-950'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-200 dark:hover:border-sky-500'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6 space-y-5">
        {activeTab === 'voice' && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 dark:border-sky-500/30 dark:bg-sky-950/25">
            <div className="flex items-start gap-3">
              <Info className="mt-1 h-6 w-6 shrink-0 text-sky-700 dark:text-sky-300" aria-hidden="true" />
              <div className="space-y-2 text-base text-slate-800 dark:text-slate-200">
                <p className="font-bold">Microphone Consent &amp; Call Privacy Notice</p>
                <p className="leading-relaxed">
                  For your privacy and phone security, KavachLive <strong>does NOT directly tap or capture</strong>{' '}
                  live WhatsApp or cellular calls. To check an ongoing call, put your phone on{' '}
                  <strong>speakerphone</strong> or repeat aloud what the caller told you. Your browser converts speech
                  into text right here so you can review it before checking.
                </p>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-300 bg-white p-4 dark:border-navy-700 dark:bg-navy-900">
              <input
                type="checkbox"
                checked={micConsentGiven}
                onChange={(e) => setMicConsentGiven(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-slate-400 text-sky-600"
              />
              <span className="text-base font-medium text-slate-800 dark:text-slate-100">
                I consent to using my browser microphone to turn speech into text for scam checking.
              </span>
            </label>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {!isListening ? (
                <button
                  type="button"
                  onClick={startListening}
                  disabled={!speechSupported}
                  className="inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-sky-600 px-6 py-3 text-lg font-bold text-white shadow hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-500 dark:text-navy-950 dark:hover:bg-sky-400"
                >
                  <Mic className="h-6 w-6" aria-hidden="true" />
                  <span>Start Listening</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopListening}
                  className="inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-red-600 px-6 py-3 text-lg font-bold text-white shadow hover:bg-red-700"
                >
                  <MicOff className="h-6 w-6 animate-pulse" aria-hidden="true" />
                  <span>Stop Listening</span>
                </button>
              )}

              {isListening && (
                <span className="inline-flex items-center gap-2 rounded-full bg-red-100 px-4 py-1.5 text-base font-bold text-red-700 dark:bg-red-500/20 dark:text-red-300">
                  <span className="h-3 w-3 animate-ping rounded-full bg-red-600" />
                  Listening... Speak clearly near your device
                </span>
              )}
            </div>

            {!speechSupported && (
              <p className="mt-3 text-base font-semibold text-amber-800 dark:text-amber-300">
                Browser speech recognition is unavailable here (Chrome or Edge works best). You can type/paste text or
                upload an audio recording instead.
              </p>
            )}

            {speechError && (
              <p className="mt-3 text-base font-semibold text-red-700 dark:text-red-300" role="alert">
                {speechError}
              </p>
            )}
          </div>
        )}

        {activeTab === 'image' && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-navy-700 dark:bg-navy-800/50">
            <ImageIcon className="mx-auto h-10 w-10 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
              Upload a Suspicious Notice, Arrest Warrant, or Chat Screenshot
            </h3>
            <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
              Supports PNG, JPG, or WEBP images up to 8 MB. Gemini reads visible text, seals, and warning signs.
            </p>

            <label className="mt-5 inline-flex min-h-[54px] cursor-pointer items-center gap-2.5 rounded-2xl bg-sky-600 px-6 py-3 text-lg font-bold text-white shadow hover:bg-sky-700 dark:bg-sky-500 dark:text-navy-950 dark:hover:bg-sky-400">
              <Upload className="h-5 w-5" aria-hidden="true" />
              <span>{imageFile ? 'Replace Screenshot' : 'Choose Screenshot Image'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageSelect}
                className="sr-only"
              />
            </label>
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-navy-700 dark:bg-navy-800/50">
            <FileAudio className="mx-auto h-10 w-10 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
              Upload a Saved Voice Note or Call Recording
            </h3>
            <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
              Supports MP3, WAV, M4A, OGG, or WEBM files up to 10 MB. KavachLive never captures live WhatsApp or cellular
              calls automatically.
            </p>

            <label className="mt-5 inline-flex min-h-[54px] cursor-pointer items-center gap-2.5 rounded-2xl bg-sky-600 px-6 py-3 text-lg font-bold text-white shadow hover:bg-sky-700 dark:bg-sky-500 dark:text-navy-950 dark:hover:bg-sky-400">
              <Upload className="h-5 w-5" aria-hidden="true" />
              <span>{audioFile ? 'Replace Audio File' : 'Choose Audio Recording'}</span>
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac"
                onChange={handleAudioSelect}
                className="sr-only"
              />
            </label>
          </div>
        )}

        {mediaError && (
          <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-base font-semibold text-red-800 dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-200" role="alert">
            {mediaError}
          </p>
        )}

        {/* Always-accessible Transcript Box */}
        <div>
          <label
            htmlFor="scam-transcript-input"
            className="block text-lg font-bold text-slate-900 dark:text-white"
          >
            What did the caller say or what does the message say?
          </label>
          <textarea
            id="scam-transcript-input"
            rows={5}
            value={transcript}
            onChange={(e) => onTranscriptChange(e.target.value)}
            placeholder="Example: Someone called claiming to be from Mumbai Police / CBI / SBI KYC Desk and told me not to tell my family and transfer money or share OTP..."
            className="mt-2 w-full rounded-2xl border-2 border-slate-300 bg-slate-50 p-4 text-lg leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-500 dark:border-navy-700 dark:bg-navy-950 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        {/* Attached Image & Audio Previews */}
        {(imageFile || audioFile) && (
          <div className="grid gap-4 md:grid-cols-2">
            {imageFile && (
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-navy-700 dark:bg-navy-800">
                <div className="flex items-center gap-3 overflow-hidden">
                  <img
                    src={imageFile.previewUrl}
                    alt="Uploaded suspicious notice preview"
                    className="h-16 w-16 shrink-0 rounded-xl border border-slate-300 object-cover dark:border-navy-600"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                      {imageFile.name}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Image attached ({formatFileSize(imageFile.size)})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onImageChange(null)}
                  aria-label="Remove uploaded image"
                  className="rounded-xl p-2.5 text-red-600 hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-950/60"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            )}

            {audioFile && (
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-navy-700 dark:bg-navy-800">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                      {audioFile.name}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Audio attached ({formatFileSize(audioFile.size)})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAudioChange(null)}
                    aria-label="Remove uploaded audio"
                    className="rounded-xl p-2.5 text-red-600 hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-950/60"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                <audio controls src={audioFile.previewUrl} className="w-full" />
              </div>
            )}
          </div>
        )}

        {/* Primary Guardian Action Button */}
        <div className="pt-2">
          <button
            type="button"
            disabled={isAnalyzing || !hasAnyInput}
            onClick={() => {
              stopListening();
              onAnalyze();
            }}
            className="flex min-h-[68px] w-full items-center justify-center gap-3 rounded-2xl bg-sky-600 px-8 py-4 text-xl font-extrabold tracking-wide text-white shadow-xl shadow-sky-600/25 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-500 dark:text-navy-950 dark:hover:bg-sky-400 sm:text-2xl"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
                <span>Checking for Scam Tactics...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-7 w-7" aria-hidden="true" />
                <span>CHECK IF THIS IS A SCAM</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
