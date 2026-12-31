import { useState } from 'react';
import {
  X,
  ArrowRight,
  ChevronLeft,
  Link2,
  GitFork,
  ListChecks,
  Compass,
  PlayCircle,
} from 'lucide-react';

const TOUR_STEPS = [
  {
    icon: Compass,
    title: 'Welcome to BriefReady',
    body: 'Paste any messy client message and we break it down honestly — every point stays linked back to the client’s exact words instead of hidden guesswork.',
  },
  {
    icon: Link2,
    title: '1. Trace every point',
    body: 'Click any item on the right to highlight its exact words on the left. If something was never mentioned, we say “No supporting evidence found.”',
  },
  {
    icon: GitFork,
    title: '2. Spot the chain reaction',
    body: 'Click an open decision to see every module, test, and estimate it touches — and which one to pin down before coding starts.',
  },
  {
    icon: ListChecks,
    title: '3. Rank questions & export',
    body: 'Questions are ranked using Scope (30%), Dependencies (30%), Timing (20%), and Risk (20%). Edit the final brief inline, save locally, or export a PDF.',
  },
];

export default function JudgeTourModal({ open, onClose, onLoadSample }) {
  const [step, setStep] = useState(0);
  if (!open) return null;

  const current = TOUR_STEPS[step];
  const Icon = current.icon;
  const isLast = step === TOUR_STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-navy-950/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-slate-200 bg-navy-950 px-6 py-4 text-white">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-200">
            Quick Product Tour · {step + 1} of {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close tour"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-600">
            <Icon className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-xl font-bold text-navy-900">{current.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{current.body}</p>

          <div className="mt-6 flex gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStep(idx)}
                className={`h-1.5 flex-1 rounded-full transition ${
                  idx === step ? 'bg-brand-600' : idx < step ? 'bg-brand-200' : 'bg-slate-200'
                }`}
                aria-label={`Go to tour step ${idx + 1}`}
              />
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="btn-ghost px-2.5 text-xs disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>

            <div className="flex items-center gap-2">
              {isLast ? (
                <>
                  <button type="button" onClick={onClose} className="btn-secondary text-xs">
                    Start Fresh
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLoadSample('ecommerce-clothing');
                    }}
                    className="btn-brand text-xs"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Load E-Commerce Sample
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="btn-primary text-xs"
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
