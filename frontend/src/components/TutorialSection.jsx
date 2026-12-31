import { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Video,
  FileText,
  Clapperboard,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  GitFork,
  ListChecks,
  FileDown,
  Sparkles,
  Link2,
} from 'lucide-react';
import { TUTORIAL_CONFIG } from '../config/tutorialConfig.js';

function SceneVisual({ type }) {
  switch (type) {
    case 'hero':
      return (
        <div className="flex h-full flex-col justify-center rounded-xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-6 text-white">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-[11px] font-semibold text-brand-200">
            <Sparkles className="h-3 w-3" /> BriefReady Platform
          </span>
          <h4 className="mt-3 font-display text-2xl font-bold leading-tight">
            Don&apos;t Assume. Analyse. Clarify. Build.
          </h4>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            Every requirement traced to exact client words, connected to downstream dependencies, and ranked before coding begins.
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {['Traceability', 'Dependencies', 'Prioritisation'].map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-xs font-medium text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </div>
      );
    case 'input':
      return (
        <div className="flex h-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Client Request Input</span>
            <div className="flex gap-1.5">
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700 border border-brand-200">
                E-Commerce Sample
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-600">
                Clinic Intake
              </span>
            </div>
          </div>
          <div className="rounded-lg border-2 border-brand-500 bg-slate-50/70 p-4 text-sm leading-relaxed text-navy-900">
            &ldquo;Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks.&rdquo;
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">128 characters · Ready for analysis</span>
            <span className="rounded-lg bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white">
              Analyze Request →
            </span>
          </div>
        </div>
      );
    case 'pipeline':
      return (
        <div className="flex h-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Real Analysis Pipeline</p>
          <div className="space-y-2">
            {[
              { label: 'Express input validation', done: true },
              { label: 'Gemini structured JSON extraction', done: true },
              { label: 'Verbatim source quote verification', done: true },
              { label: 'Dependency graph & 4-factor scoring', active: true },
              { label: 'Editable project brief assembly', active: false },
            ].map((s, i) => (
              <div
                key={s.label}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                  s.done
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : s.active
                    ? 'border-brand-300 bg-brand-50 text-brand-800'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <span className="font-mono text-[10px]">0{i + 1}</span>
                <span className="flex-1">{s.label}</span>
                {s.done && <CheckCircle2 className="h-3.5 w-3.5" />}
              </div>
            ))}
          </div>
        </div>
      );
    case 'decision-map':
      return (
        <div className="flex h-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-900">BriefReady Decision Map</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
              Readiness: 34/100
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <div className="mt-1.5 text-xl font-bold text-emerald-900">2</div>
              <div className="text-[11px] font-medium text-emerald-700">Confirmed</div>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <div className="mt-1.5 text-xl font-bold text-amber-900">3</div>
              <div className="text-[11px] font-medium text-amber-700">Unclear</div>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
              <HelpCircle className="h-4 w-4 text-rose-600" />
              <div className="mt-1.5 text-xl font-bold text-rose-900">5</div>
              <div className="text-[11px] font-medium text-rose-700">Missing</div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            Deterministic completeness score — never presented as an arbitrary AI probability.
          </div>
        </div>
      );
    case 'evidence':
      return (
        <div className="grid h-full grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="mb-2 flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400">
              <Link2 className="h-3 w-3 text-brand-600" /> Original Text
            </div>
            <p className="text-xs leading-6 text-slate-700">
              Build a <span className="rounded bg-amber-100 px-1 ring-2 ring-brand-600 font-semibold">modern</span>{' '}
              <span className="rounded bg-emerald-100 px-1">e-commerce website</span> for my clothing business...
            </p>
          </div>
          <div className="space-y-2">
            <div className="rounded-lg border-2 border-brand-500 bg-white p-2.5 text-xs">
              <div className="font-semibold text-navy-900">REQ-02 · Design Style</div>
              <div className="mt-0.5 text-[10px] text-amber-700">Unclear · Exact quote linked</div>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs">
              <div className="font-semibold text-rose-900">REQ-05 · Payment Gateway</div>
              <div className="mt-0.5 text-[10px] text-rose-700">No supporting evidence found.</div>
            </div>
          </div>
        </div>
      );
    case 'dependencies':
      return (
        <div className="flex h-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <GitFork className="h-3.5 w-3.5 text-brand-600" /> Dependency Blast Radius
          </div>
          <div className="flex items-center gap-3">
            <div className="w-36 shrink-0 rounded-lg border-2 border-rose-400 bg-rose-50 p-3 text-center">
              <div className="text-[10px] font-bold uppercase text-rose-600">Missing Decision</div>
              <div className="mt-1 text-xs font-bold text-rose-950">Payment Gateway</div>
            </div>
            <div className="flex-1 space-y-1.5">
              {['Backend Payment Architecture', 'Security & PCI Scope', 'QA Testing Strategy', 'Development Estimate'].map((c) => (
                <div key={c} className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-navy-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    case 'priorities':
      return (
        <div className="flex h-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <ListChecks className="h-3.5 w-3.5 text-brand-600" /> Transparent Scoring Formula
          </div>
          <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-navy-900">Q-01 · Which payment provider?</span>
              <span className="rounded-full bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">92/100</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] text-slate-600">
              <div>Scope Impact (30%): <strong className="text-navy-900">5/5</strong></div>
              <div>Dependencies (30%): <strong className="text-navy-900">5/5</strong></div>
              <div>Timing (20%): <strong className="text-navy-900">4/5</strong></div>
              <div>Assumption Risk (20%): <strong className="text-navy-900">5/5</strong></div>
            </div>
          </div>
        </div>
      );
    case 'brief':
    default:
      return (
        <div className="flex h-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <div className="text-xs font-bold text-navy-900">Clothing E-Commerce Brief</div>
              <div className="text-[10px] text-slate-500">Inline Editable · Client vs AI-Proposed Tagged</div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md bg-brand-600 px-2.5 py-1 text-[10px] font-semibold text-white">
              <FileDown className="h-3 w-3" /> Export PDF
            </span>
          </div>
          <div className="mt-3 space-y-2 text-[11px]">
            <div className="flex items-center justify-between rounded bg-emerald-50 px-2.5 py-1.5 text-emerald-800">
              <span>Storefront catalog &amp; product pages</span>
              <span className="font-bold uppercase text-[9px]">Client-Confirmed</span>
            </div>
            <div className="flex items-center justify-between rounded bg-accent-50 px-2.5 py-1.5 text-accent-800">
              <span>Responsive mobile checkout (&lt;3s load)</span>
              <span className="font-bold uppercase text-[9px]">AI-Proposed</span>
            </div>
            <div className="flex items-center justify-between rounded bg-amber-50 px-2.5 py-1.5 text-amber-800">
              <span>Payment &amp; shipping integration</span>
              <span className="font-bold uppercase text-[9px]">Pending Input</span>
            </div>
          </div>
        </div>
      );
  }
}

export default function TutorialSection({ compact = false }) {
  const { videoUrl, posterUrl, title, subtitle, scenes, targetDurationSeconds } = TUTORIAL_CONFIG;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showScript, setShowScript] = useState(false);

  const activeScene = scenes[activeIndex];
  const elapsedBefore = scenes
    .slice(0, activeIndex)
    .reduce((sum, s) => sum + s.durationSec, 0);

  useEffect(() => {
    if (!isPlaying || videoUrl) return;
    const timer = setTimeout(() => {
      if (activeIndex < scenes.length - 1) {
        setActiveIndex((prev) => prev + 1);
      } else {
        setIsPlaying(false);
      }
    }, activeScene.durationSec * 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, activeIndex, activeScene.durationSec, scenes.length, videoUrl]);

  const progressPct = Math.round(((elapsedBefore + activeScene.durationSec) / targetDurationSeconds) * 100);

  return (
    <div className={compact ? '' : 'mx-auto max-w-6xl'}>
      {!compact && (
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="section-eyebrow">
            <Video className="h-3.5 w-3.5" />
            Product Walkthrough · 80 Seconds
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-base text-slate-600">{subtitle}</p>
        </div>
      )}

      {/* Real video slot if configured; otherwise interactive 8-scene guided walkthrough */}
      {videoUrl ? (
        <div className="surface-card overflow-hidden">
          <video
            src={videoUrl}
            poster={posterUrl || undefined}
            controls
            className="aspect-video w-full bg-navy-950"
          />
        </div>
      ) : (
        <div className="surface-card overflow-hidden border-slate-200">
          {/* Player header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-navy-950 px-5 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 font-mono text-xs font-bold">
                {activeScene.step}
              </span>
              <span className="text-sm font-semibold">{activeScene.title}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-300">{activeScene.timecode}</span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-200">
                Interactive Walkthrough
              </span>
            </div>
          </div>

          {/* Main stage */}
          <div className="grid lg:grid-cols-12">
            <div className="bg-slate-100/80 p-5 sm:p-7 lg:col-span-7">
              <div className="h-64 sm:h-72">
                <SceneVisual type={activeScene.visualType} />
              </div>

              {/* Captions bar */}
              <div className="mt-4 rounded-xl bg-navy-900 px-4 py-3 text-center text-xs sm:text-sm font-medium leading-relaxed text-white">
                {activeScene.caption}
              </div>

              {/* Controls */}
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition hover:bg-brand-700"
                  aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  disabled={activeIndex === 0}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Previous scene"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex-1">
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand-600 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => Math.min(scenes.length - 1, i + 1))}
                  disabled={activeIndex === scenes.length - 1}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Next scene"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs text-slate-500">
                  {activeIndex + 1}/{scenes.length}
                </span>
              </div>
            </div>

            {/* Chapter list */}
            <div className="border-t border-slate-200 bg-white p-4 lg:col-span-5 lg:border-l lg:border-t-0">
              <div className="mb-2.5 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Chapters ({targetDurationSeconds}s total)
              </div>
              <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {scenes.map((scene, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setIsPlaying(false);
                      }}
                      className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left transition ${
                        active
                          ? 'border-brand-300 bg-brand-50 text-navy-900'
                          : 'border-transparent hover:border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                          active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {scene.step}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold">{scene.title}</div>
                        <div className="font-mono text-[10px] text-slate-400">{scene.timecode}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-navy-900">Narration: </span>
                  {activeScene.narration}
                </p>
              </div>
            </div>
          </div>

          {/* Toggleable script & recording guide */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
            <span className="text-xs text-slate-500">
              Replace with your recorded MP4 anytime in <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-navy-900 border border-slate-200">src/config/tutorialConfig.js</code>
            </span>
            <button
              type="button"
              onClick={() => setShowScript((s) => !s)}
              className="btn-ghost text-xs text-brand-700"
            >
              {showScript ? <Clapperboard className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
              {showScript ? 'Hide Script & Recording Guide' : 'View Narration Script & Recording Guide'}
            </button>
          </div>

          {showScript && (
            <div className="border-t border-slate-200 bg-white p-5">
              <div className="grid gap-3 md:grid-cols-2">
                {scenes.map((scene) => (
                  <div key={scene.id} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-navy-900">
                        Scene {scene.step}: {scene.title}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">{scene.timecode}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">
                      <strong className="text-navy-900">Voiceover:</strong> &ldquo;{scene.narration}&rdquo;
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-brand-700">
                      <strong>Screen Action:</strong> {scene.recordingNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
