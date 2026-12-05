import { KeyRound, Moon, PhoneCall, ShieldCheck, Sun } from 'lucide-react';

export default function Header({
  theme,
  onToggleTheme,
  proxyStatus,
  hasTempKey,
  onOpenSettings,
}) {
  const isDark = theme === 'dark';

  let modeLabel = 'Demo Mode Ready (No API Key Needed)';
  let modeStyle =
    'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:bg-sky-400/15 dark:text-sky-300 dark:border-sky-400/30';

  if (proxyStatus?.proxyConfigured) {
    modeLabel = 'Secure Server Proxy Connected';
    modeStyle =
      'bg-emerald-500/15 text-emerald-800 border-emerald-500/30 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/30';
  } else if (hasTempKey) {
    modeLabel = 'Temporary Prototype Key Active';
    modeStyle =
      'bg-amber-500/15 text-amber-800 border-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/30';
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-navy-700 dark:bg-navy-950/95">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-lg shadow-sky-600/25 dark:bg-sky-500">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                KavachLive
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-sm font-semibold ${modeStyle}`}
              >
                {modeLabel}
              </span>
            </div>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Digital Arrest &amp; Impersonation Shield
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="tel:1930"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-base font-bold text-red-700 transition hover:bg-red-100 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-900/60"
          >
            <PhoneCall className="h-5 w-5" aria-hidden="true" />
            <span>Helpline: 1930</span>
          </a>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-base font-semibold text-slate-800 transition hover:bg-slate-200 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-100 dark:hover:bg-navy-700"
          >
            <KeyRound className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>AI Setup</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark navy mode'}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-base font-semibold text-slate-800 transition hover:bg-slate-200 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-100 dark:hover:bg-navy-700"
          >
            {isDark ? (
              <>
                <Sun className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-5 w-5 text-navy-800" aria-hidden="true" />
                <span>Dark Navy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
