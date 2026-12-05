import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Lock, Server, ShieldAlert, X } from 'lucide-react';

export default function ApiSettingsModal({
  isOpen,
  onClose,
  proxyStatus,
  temporaryApiKey,
  onSaveTemporaryKey,
}) {
  const [draftKey, setDraftKey] = useState(temporaryApiKey || '');
  const [showKey, setShowKey] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveTemporaryKey(draftKey.trim());
    onClose();
  };

  const handleClear = () => {
    setDraftKey('');
    onSaveTemporaryKey('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-navy-700 dark:bg-navy-900 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 id="api-settings-title" className="text-2xl font-bold text-slate-900 dark:text-white">
                AI Connection &amp; Security Settings
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                Demo Mode works immediately without any API key.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI settings"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-navy-800 dark:hover:text-white"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Server-side Proxy Status */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-navy-700 dark:bg-navy-800/70">
            <div className="flex items-center gap-3">
              <Server className="h-6 w-6 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Production Mode: Server-Side Gemini Proxy
              </h3>
            </div>
            <p className="mt-2 text-base leading-relaxed text-slate-700 dark:text-slate-300">
              In production, your Gemini API key must stay on the backend server (<code>/api/analyze</code>) and
              never be bundled into frontend code.
            </p>
            <div className="mt-3 flex items-center gap-2 text-base font-semibold">
              {proxyStatus?.proxyConfigured ? (
                <span className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  Server proxy is active and configured ({proxyStatus.model}).
                </span>
              ) : proxyStatus?.reachable ? (
                <span className="inline-flex items-center gap-2 text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  Server proxy reached, but GEMINI_API_KEY is not set on the server.
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  Running in frontend-only / offline Demo Mode (server proxy not running).
                </span>
              )}
            </div>
          </div>

          {/* Frontend Prototype Temporary Key */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-500/40 dark:bg-amber-950/25"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-1 h-6 w-6 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <div>
                <h3 className="text-lg font-bold text-amber-950 dark:text-amber-200">
                  Prototype Testing: Temporary User-Supplied Key
                </h3>
                <p className="mt-1 text-base leading-relaxed text-amber-900 dark:text-amber-100/90">
                  <strong>Security Warning:</strong> Only enter a temporary Gemini API key here for personal
                  frontend-only testing. Never deploy an unrestricted API key in public frontend code. This key is
                  kept strictly in memory for this browser tab and disappears when you close or refresh the page.
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="temp-gemini-key"
                className="block text-base font-semibold text-slate-900 dark:text-white"
              >
                Temporary Gemini API Key (Optional)
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="temp-gemini-key"
                  type={showKey ? 'text' : 'password'}
                  value={draftKey}
                  onChange={(e) => setDraftKey(e.target.value)}
                  placeholder="AIza... (leave blank for Demo Mode)"
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 dark:border-navy-700 dark:bg-navy-950 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="inline-flex min-w-[52px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-200"
                >
                  {showKey ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
              {temporaryApiKey && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[48px] rounded-xl border border-red-300 bg-white px-4 py-2 text-base font-semibold text-red-700 hover:bg-red-50 dark:border-red-500/40 dark:bg-navy-900 dark:text-red-300"
                >
                  Remove Key
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-base font-semibold text-slate-800 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[48px] rounded-xl bg-sky-600 px-6 py-2 text-base font-bold text-white shadow hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400"
              >
                Save for This Session
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
