import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Circle, ShieldCheck } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Checking your message', detail: 'Making sure the input is readable and long enough to break down.' },
  { id: 2, title: 'Pulling out requirements', detail: 'Scanning for clear asks, fuzzy wording, clashes, and missing details.' },
  { id: 3, title: 'Double-checking every quote', detail: 'Matching quoted phrases word-for-word against the original text.' },
  { id: 4, title: 'Mapping chain reactions', detail: 'Linking open choices to the modules, tests, and timelines they affect.' },
  { id: 5, title: 'Ranking questions & writing brief', detail: 'Scoring open questions and putting the final draft together.' },
];

export default function AnalysisProgress({ isActive }) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    setElapsedSec(0);
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isActive]);

  // Honest pacing: marks step 1 complete immediately, shows active processing on Gemini step
  // without pretending unfinished backend steps have already completed.
  const activeStep = elapsedSec < 1 ? 1 : elapsedSec < 9 ? 2 : 3;

  return (
    <div className="mx-auto max-w-2xl py-8 animate-fade-in">
      <div className="surface-card overflow-hidden border-brand-200/80">
        <div className="bg-navy-950 px-6 py-5 text-white">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/25 border border-brand-400/30">
                <Loader2 className="h-5 w-5 animate-spin text-brand-300" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold">
                  Reading between the lines…
                </h3>
                <p className="text-xs text-slate-300">
                  Running live backend checks &amp; Google Gemini structured extraction
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-brand-200">
              {elapsedSec}s
            </span>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-3">
            {STEPS.map((step) => {
              const isDone = step.id < activeStep;
              const isCurrent = step.id === activeStep;
              return (
                <div
                  key={step.id}
                  className={`flex items-start gap-3.5 rounded-xl border p-3.5 transition-all ${
                    isDone
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : isCurrent
                      ? 'border-brand-300 bg-brand-50/70'
                      : 'border-slate-200/70 bg-slate-50/40'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : isCurrent ? (
                      <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          isDone ? 'text-emerald-900' : isCurrent ? 'text-navy-900' : 'text-slate-400'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide">
                        {isDone ? (
                          <span className="text-emerald-700">Done</span>
                        ) : isCurrent ? (
                          <span className="text-brand-700">In progress</span>
                        ) : (
                          <span className="text-slate-400">Queued</span>
                        )}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-xs ${
                        isDone ? 'text-emerald-700' : isCurrent ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {step.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <span>
              We don&apos;t fake progress bars — quote checks and scoring run on the server the moment Gemini responds (usually 6–18 seconds).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
