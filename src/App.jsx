import { useEffect, useRef, useState } from 'react';
import { AlertCircle, KeyRound, ShieldAlert } from 'lucide-react';
import AnalysisResult from './components/AnalysisResult';
import ApiSettingsModal from './components/ApiSettingsModal';
import DemoScenarios from './components/DemoScenarios';
import GuardianInputs from './components/GuardianInputs';
import Header from './components/Header';
import OfficialHelpCard from './components/OfficialHelpCard';
import { DEMO_SCENARIOS } from './data/demoScenarios';
import { analyzeCommunication, checkProxyStatus } from './services/geminiService';
import { DEFAULT_GEMINI_MODEL } from './utils/geminiPayload';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [proxyStatus, setProxyStatus] = useState({
    reachable: false,
    proxyConfigured: false,
    model: DEFAULT_GEMINI_MODEL,
  });
  // Stored strictly in memory for prototype testing only; never persisted to localStorage
  const [temporaryApiKey, setTemporaryApiKey] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [transcript, setTranscript] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [activeScenarioId, setActiveScenarioId] = useState(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [resultMeta, setResultMeta] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const resultSectionRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    checkProxyStatus().then((status) => {
      if (active) {
        setProxyStatus(status);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const scrollToResult = () => {
    requestAnimationFrame(() => {
      resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const runAnalysis = async ({
    inputTranscript,
    inputImage = null,
    inputAudio = null,
    demoScenario = null,
  }) => {
    setErrorMessage('');
    setIsAnalyzing(true);

    try {
      const response = await analyzeCommunication({
        transcript: inputTranscript,
        image: inputImage ? { data: inputImage.data, mimeType: inputImage.mimeType } : null,
        audio: inputAudio ? { data: inputAudio.data, mimeType: inputAudio.mimeType } : null,
        temporaryApiKey,
        demoScenario,
        preferProxy: proxyStatus.proxyConfigured,
      });

      setResultMeta(response);
      scrollToResult();
    } catch (err) {
      setResultMeta(null);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not analyze this communication. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectScenario = (scenario) => {
    setActiveScenarioId(scenario.id);
    setTranscript(scenario.inputText);
    setImageFile(null);
    setAudioFile(null);

    runAnalysis({
      inputTranscript: scenario.inputText,
      demoScenario: scenario,
    });
  };

  const handleAnalyzeCustom = () => {
    const matchingScenario =
      !imageFile &&
      !audioFile &&
      DEMO_SCENARIOS.find(
        (scenario) => scenario.inputText.trim() === transcript.trim()
      );

    setActiveScenarioId(matchingScenario ? matchingScenario.id : null);

    runAnalysis({
      inputTranscript: transcript,
      inputImage: imageFile,
      inputAudio: audioFile,
      demoScenario: matchingScenario || null,
    });
  };

  const handleTranscriptChange = (nextValue) => {
    setTranscript(nextValue);
    if (activeScenarioId) {
      const current = DEMO_SCENARIOS.find((s) => s.id === activeScenarioId);
      if (current && current.inputText.trim() !== nextValue.trim()) {
        setActiveScenarioId(null);
      }
    }
  };

  const handleClearAll = () => {
    setTranscript('');
    setImageFile(null);
    setAudioFile(null);
    setActiveScenarioId(null);
    setResultMeta(null);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-navy-950 dark:text-slate-100">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        proxyStatus={proxyStatus}
        hasTempKey={Boolean(temporaryApiKey)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
        {/* Top Reassurance Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-base text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-100">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <p className="font-medium leading-relaxed">
              <strong>Remember:</strong> Indian Police, CBI, ED, and Courts <strong>never</strong> conduct a
              &ldquo;Digital Arrest&rdquo; on video call and never ask you to transfer money to verify innocence.
            </p>
          </div>
        </div>

        {/* Guardian Mode Input Card */}
        <GuardianInputs
          transcript={transcript}
          onTranscriptChange={handleTranscriptChange}
          imageFile={imageFile}
          onImageChange={setImageFile}
          audioFile={audioFile}
          onAudioChange={setAudioFile}
          onAnalyze={handleAnalyzeCustom}
          isAnalyzing={isAnalyzing}
          onClearAll={handleClearAll}
        />

        {/* Error Display (Honest Handling When Live AI Is Unavailable or Malformed) */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 text-slate-900 shadow-lg dark:border-amber-500/50 dark:bg-navy-900 dark:text-white"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <h2 className="text-xl font-bold">Live AI Analysis Unavailable</h2>
                  <p className="mt-1 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                    {errorMessage}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-base font-bold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-navy-950"
              >
                <KeyRound className="h-5 w-5" aria-hidden="true" />
                <span>Open AI Setup</span>
              </button>
            </div>
          </div>
        )}

        {/* Analysis & Emergency Intervention Section */}
        <div ref={resultSectionRef} className="scroll-mt-24">
          <AnalysisResult resultMeta={resultMeta} />
        </div>

        {/* 3 Demo Scenarios */}
        <DemoScenarios
          activeScenarioId={activeScenarioId}
          onSelectScenario={handleSelectScenario}
          isAnalyzing={isAnalyzing}
        />

        {/* Always-Accessible Official Helpline Card */}
        <OfficialHelpCard />
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-base text-slate-600 dark:border-navy-800 dark:text-slate-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            KavachLive — Digital Arrest &amp; Impersonation Shield
          </p>
          <p className="mt-1">
            Designed for elderly Indian citizens and families. In any emergency, hang up, call your family, and dial{' '}
            <strong className="text-red-600 dark:text-red-400">1930</strong>.
          </p>
        </div>
      </footer>

      <ApiSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        proxyStatus={proxyStatus}
        temporaryApiKey={temporaryApiKey}
        onSaveTemporaryKey={setTemporaryApiKey}
      />
    </div>
  );
}
