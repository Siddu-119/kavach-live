import { ExternalLink, Globe, PhoneCall, Shield } from 'lucide-react';

export default function OfficialHelpCard() {
  return (
    <section
      aria-labelledby="official-help-heading"
      className="rounded-3xl border-2 border-sky-200 bg-gradient-to-br from-sky-50 to-white p-6 shadow-lg dark:border-navy-700 dark:from-navy-900 dark:to-navy-950 sm:p-8"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white dark:bg-sky-500">
          <Shield className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h2 id="official-help-heading" className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Official Government Cyber Crime Help (India)
          </h2>
          <p className="mt-1 text-lg text-slate-600 dark:text-slate-300">
            If you shared money, an OTP, or feel threatened, contact the official Indian Cyber Crime team right away.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <a
          href="tel:1930"
          className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border-2 border-red-300 bg-red-50 p-5 transition hover:border-red-500 hover:bg-red-100 dark:border-red-500/40 dark:bg-red-950/40 dark:hover:bg-red-950/70"
        >
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
              National Cyber Crime Helpline
            </p>
            <p className="mt-1 text-4xl font-black tracking-tight text-red-700 dark:text-red-200">
              1930
            </p>
            <p className="mt-1 text-base font-medium text-slate-700 dark:text-slate-200">
              Tap to call 24×7 toll-free helpline
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow">
            <PhoneCall className="h-7 w-7" aria-hidden="true" />
          </div>
        </a>

        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border-2 border-sky-300 bg-white p-5 transition hover:border-sky-500 hover:bg-sky-50 dark:border-sky-500/40 dark:bg-navy-800/80 dark:hover:bg-navy-800"
        >
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              Official Government Portal
            </p>
            <p className="mt-1 break-all text-xl font-extrabold text-slate-900 dark:text-white sm:break-normal sm:truncate sm:text-2xl">
              https://cybercrime.gov.in
            </p>
            <p className="mt-1 text-base font-medium text-slate-600 dark:text-slate-300">
              Report cyber fraud &amp; impersonation online
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white shadow">
            <Globe className="h-7 w-7" aria-hidden="true" />
          </div>
        </a>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white/80 p-5 dark:border-navy-700 dark:bg-navy-900/70">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          3 Calm Steps to Stay Safe Right Now
        </h3>
        <ol className="mt-3 grid gap-3 text-base text-slate-700 dark:text-slate-200 sm:grid-cols-3">
          <li className="rounded-xl bg-slate-100 p-3.5 dark:bg-navy-800">
            <span className="font-extrabold text-sky-700 dark:text-sky-300">1. Disconnect:</span> Hang up the phone
            or video call immediately. Block the caller.
          </li>
          <li className="rounded-xl bg-slate-100 p-3.5 dark:bg-navy-800">
            <span className="font-extrabold text-sky-700 dark:text-sky-300">2. Call Family:</span> Speak to your
            son, daughter, spouse, or trusted friend right away.
          </li>
          <li className="rounded-xl bg-slate-100 p-3.5 dark:bg-navy-800">
            <span className="font-extrabold text-sky-700 dark:text-sky-300">3. Call 1930:</span> Report quickly if
            you paid money or shared an OTP so banks can freeze the transfer.
          </li>
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span>Always verify bank calls only through the official number printed on your debit/credit card.</span>
        </div>
      </div>
    </section>
  );
}
