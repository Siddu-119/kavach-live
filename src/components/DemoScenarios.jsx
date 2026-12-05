import { AlertOctagon, CheckCircle2, Play, ShieldAlert } from 'lucide-react';
import { DEMO_SCENARIOS } from '../data/demoScenarios';

export default function DemoScenarios({ activeScenarioId, onSelectScenario, isAnalyzing }) {
  return (
    <section aria-labelledby="demo-scenarios-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="demo-scenarios-heading" className="text-2xl font-bold text-slate-900 dark:text-white">
            Try Real-World Demo Scenarios (No API Key Needed)
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Tap any card below to load the example and see KavachLive protection immediately.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {DEMO_SCENARIOS.map((scenario) => {
          const isSafeDemo = scenario.sampleResult.threat_level === 'SAFE';
          const isSelected = activeScenarioId === scenario.id;

          return (
            <button
              key={scenario.id}
              type="button"
              disabled={isAnalyzing}
              onClick={() => onSelectScenario(scenario)}
              className={`group flex flex-col justify-between rounded-2xl border-2 p-5 text-left transition focus-visible:outline-none ${
                isSelected
                  ? isSafeDemo
                    ? 'border-emerald-500 bg-emerald-50/90 shadow-lg dark:border-emerald-400 dark:bg-emerald-950/30'
                    : 'border-red-500 bg-red-50/90 shadow-lg dark:border-red-400 dark:bg-red-950/30'
                  : 'border-slate-200 bg-white hover:border-sky-400 hover:shadow-md dark:border-navy-700 dark:bg-navy-900 dark:hover:border-sky-500'
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${
                      isSafeDemo
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
                    }`}
                  >
                    {isSafeDemo ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : scenario.id === 'digital-arrest' ? (
                      <AlertOctagon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    )}
                    {scenario.badge}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold leading-snug text-slate-900 dark:text-white">
                  {scenario.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {scenario.shortDescription}
                </p>
              </div>

              <div className="mt-5 inline-flex items-center gap-2 text-base font-bold text-sky-700 group-hover:underline dark:text-sky-300">
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{isSelected ? 'Selected — Run Again' : 'Test This Scenario'}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
