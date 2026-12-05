import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  PhoneOff,
  Quote,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { THREAT_LEVELS } from '../utils/analysisSchema';
import { isSpeechSynthesisSupported, speakAnalysis, stopSpeaking } from '../utils/speechUtils';
import FamilySosModal from './FamilySosModal';

export default function AnalysisResult({ resultMeta }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechStatusMsg, setSpeechStatusMsg] = useState('');
  const [isSosOpen, setIsSosOpen] = useState(false);

  const analysis = resultMeta?.analysis;

  useEffect(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setSpeechStatusMsg('');
    return () => stopSpeaking();
  }, [resultMeta]);

  if (!analysis) return null;

  const isCritical = analysis.threat_level === THREAT_LEVELS.CRITICAL_SCAM;
  const isSuspicious = analysis.threat_level === THREAT_LEVELS.SUSPICIOUS;
  const isSafe = analysis.threat_level === THREAT_LEVELS.SAFE;

  const ttsSupported = isSpeechSynthesisSupported();

  const handleToggleSpeech = () => {
    setSpeechStatusMsg('');
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const started = speakAnalysis(analysis, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setSpeechStatusMsg(msg);
      },
    });
    if (!started) {
      setIsSpeaking(false);
    }
  };

  const bannerTheme = isCritical
    ? 'border-red-500 bg-red-600 text-white shadow-2xl shadow-red-600/30'
    : isSuspicious
      ? 'border-amber-500 bg-amber-500 text-slate-950 shadow-xl shadow-amber-500/20'
      : 'border-emerald-500 bg-emerald-600 text-white shadow-xl shadow-emerald-600/20';

  const cardBorder = isCritical
    ? 'border-red-500 dark:border-red-500/70'
    : isSuspicious
      ? 'border-amber-400 dark:border-amber-500/60'
      : 'border-emerald-400 dark:border-emerald-500/60';

  const barColor = isCritical ? 'bg-red-500' : isSuspicious ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <section aria-live="polite" className="space-y-6">
      {/* Main Emergency / Verdict Container */}
      <div
        className={`overflow-hidden rounded-3xl border-4 bg-white shadow-2xl dark:bg-navy-900 ${cardBorder}`}
      >
        {/* High-Contrast Emergency Intervention Banner */}
        <div className={`p-6 sm:p-8 ${bannerTheme}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-black/20">
                {isCritical ? (
                  <PhoneOff className="h-9 w-9" aria-hidden="true" />
                ) : isSuspicious ? (
                  <AlertTriangle className="h-9 w-9" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/25 px-3.5 py-1 text-sm font-black uppercase tracking-wider">
                    {isCritical
                      ? 'CRITICAL SCAM ALERT'
                      : isSuspicious
                        ? 'SUSPICIOUS — DO NOT RUSH'
                        : 'LIKELY SAFE ALERT'}
                  </span>
                  <span className="rounded-full bg-black/20 px-3.5 py-1 text-sm font-bold">
                    {analysis.scam_type}
                  </span>
                </div>

                <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
                  {isCritical && !analysis.headline_action.toUpperCase().includes('STOP — HANG UP NOW')
                    ? `STOP — HANG UP NOW. ${analysis.headline_action}`
                    : analysis.headline_action}
                </h2>
              </div>
            </div>

            {/* Risk Score Meter */}
            <div className="min-w-[170px] rounded-2xl bg-black/20 p-4 text-center">
              <p className="text-sm font-bold uppercase tracking-wider opacity-90">Risk Score</p>
              <p className="mt-1 text-4xl font-black">{analysis.risk_score}/100</p>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/30">
                <div
                  className={`h-full rounded-full ${isSafe ? 'bg-white' : 'bg-white'}`}
                  style={{ width: `${analysis.risk_score}%` }}
                />
              </div>
            </div>
          </div>

          {isCritical && (
            <div className="mt-5 rounded-2xl bg-black/25 p-4 text-lg font-bold leading-relaxed">
              <AlertOctagon className="mr-2 inline-block h-6 w-6 align-text-bottom" aria-hidden="true" />
              Do NOT pay money, do NOT share any OTP, do NOT install AnyDesk/QuickSupport, and do NOT stay alone on a
              video call. Disconnect right now and talk to your family.
            </div>
          )}
        </div>

        {/* Action Toolbar: Read Aloud + Family SOS + Source Mode Info */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-5 dark:border-navy-700 dark:bg-navy-950/70 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!ttsSupported}
                onClick={handleToggleSpeech}
                className="inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl border-2 border-sky-600 bg-sky-600 px-6 py-3 text-lg font-bold text-white shadow hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-sky-400 dark:bg-sky-500 dark:text-navy-950 dark:hover:bg-sky-400"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="h-6 w-6" aria-hidden="true" />
                    <span>Stop Reading Aloud</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-6 w-6" aria-hidden="true" />
                    <span>Read Aloud</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsSosOpen(true)}
                className="inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-extrabold text-white shadow-lg hover:bg-emerald-700"
              >
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
                <span>Send Family SOS on WhatsApp</span>
              </button>
            </div>

            <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {resultMeta.notice}
            </div>
          </div>

          {speechStatusMsg && (
            <p className="mt-3 text-base font-semibold text-amber-700 dark:text-amber-300">
              {speechStatusMsg}
            </p>
          )}
        </div>

        {/* Analysis Body: Manipulation Tactics + Reality Check */}
        <div className="space-y-8 p-6 sm:p-8">
          {/* Risk bar visual */}
          <div>
            <div className="mb-2 flex items-center justify-between text-base font-bold text-slate-700 dark:text-slate-200">
              <span>Danger Assessment</span>
              <span>{analysis.risk_score}% Risk</span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${analysis.risk_score}%` }}
              />
            </div>
          </div>

          {/* Detected Manipulation Tactics */}
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {analysis.manipulation_tactics.length > 0
                ? 'Psychological Manipulation & Warning Signs Detected'
                : 'No Manipulation Tricks Found'}
            </h3>

            {analysis.manipulation_tactics.length > 0 ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {analysis.manipulation_tactics.map((item, idx) => (
                  <article
                    key={`${item.tactic}-${idx}`}
                    className="rounded-2xl border-2 border-red-200 bg-red-50/70 p-5 dark:border-red-500/30 dark:bg-red-950/20"
                  >
                    <h4 className="text-xl font-extrabold text-red-800 dark:text-red-300">
                      {item.tactic}
                    </h4>
                    <p className="mt-2 text-lg leading-relaxed text-slate-800 dark:text-slate-200">
                      {item.explanation}
                    </p>
                    <div className="mt-4 rounded-xl border border-red-200 bg-white p-3.5 dark:border-red-500/30 dark:bg-navy-950">
                      <p className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-red-700 dark:text-red-300">
                        <Quote className="h-4 w-4" aria-hidden="true" />
                        Exact Evidence Found
                      </p>
                      <p className="mt-1 text-base italic text-slate-800 dark:text-slate-200">
                        {item.evidence_quote}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-lg text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/25 dark:text-emerald-100">
                No fake authority, secrecy demand, arrest threat, or OTP pressure was detected in this message. Still,
                always double-check independently if anything feels unusual.
              </div>
            )}
          </div>

          {/* Reality Check Facts */}
          <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-6 dark:border-sky-500/30 dark:bg-sky-950/20">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-7 w-7 shrink-0 text-sky-700 dark:text-sky-300" aria-hidden="true" />
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Reality Check — What Is Actually True
              </h3>
            </div>
            <ul className="mt-4 space-y-3">
              {analysis.reality_check_facts.map((fact, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-white p-4 text-lg leading-relaxed text-slate-800 shadow-sm dark:bg-navy-900 dark:text-slate-100"
                >
                  <CheckCircle2
                    className="mt-1 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Family SOS Preview Box */}
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/80 p-6 dark:border-emerald-500/40 dark:bg-emerald-950/20">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Tell Your Family Right Away
                </h3>
                <p className="mt-1 text-lg text-slate-700 dark:text-slate-300">
                  Scammers isolate victims so nobody stops them. One message to your family breaks their control.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSosOpen(true)}
                className="inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-emerald-700"
              >
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
                <span>Review &amp; Send WhatsApp SOS</span>
              </button>
            </div>
            <p className="mt-4 rounded-xl border border-emerald-200 bg-white p-4 text-base italic text-slate-800 dark:border-emerald-500/30 dark:bg-navy-900 dark:text-slate-200">
              &ldquo;{analysis.family_sos_message}&rdquo;
            </p>
          </div>
        </div>
      </div>

      <FamilySosModal
        key={analysis.family_sos_message}
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
        initialMessage={analysis.family_sos_message}
      />
    </section>
  );
}
