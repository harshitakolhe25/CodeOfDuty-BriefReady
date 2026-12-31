import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  AlertOctagon,
  Eye,
  Info,
  GitFork,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export default function DecisionMapView({ analysis, onNavigate }) {
  const [showFormula, setShowFormula] = useState(false);

  const dm = analysis?.decisionMap || {};
  const counts = dm.counts || {};
  const readiness = dm.readiness || { index: 0, label: 'Draft', formulaDescription: '' };
  const lanes = dm.lanes || { confirmed: [], unclear: [], missing: [], blockingChains: [] };
  const contradictions = analysis?.contradictions || [];

  const readinessColor =
    readiness.index >= 75
      ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
      : readiness.index >= 50
      ? 'text-brand-700 bg-brand-50 border-brand-200'
      : readiness.index >= 30
      ? 'text-amber-700 bg-amber-50 border-amber-200'
      : 'text-rose-700 bg-rose-50 border-rose-200';

  const barColor =
    readiness.index >= 75
      ? 'bg-emerald-500'
      : readiness.index >= 50
      ? 'bg-brand-600'
      : readiness.index >= 30
      ? 'bg-amber-500'
      : 'bg-rose-500';

  const unresolvedQuestionsOpen = (analysis?.clarificationQuestions || []).filter((q) => !q.resolved).length;
  const criticalOpen = (analysis?.clarificationQuestions || []).filter(
    (q) => q.priority === 'Critical' && !q.resolved
  ).length;

  const kpis = [
    {
      label: 'Confirmed',
      value: counts.confirmedCount ?? 0,
      sub: `${counts.verifiedEvidenceCount ?? 0} verified verbatim`,
      icon: CheckCircle2,
      tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-700',
      valueTone: 'text-emerald-900',
      onClick: () => onNavigate('evidence', { filter: 'confirmed' }),
    },
    {
      label: 'Unclear',
      value: counts.unclearCount ?? 0,
      sub: 'Needs measurable criteria',
      icon: AlertTriangle,
      tone: 'border-amber-200 bg-amber-50/70 text-amber-700',
      valueTone: 'text-amber-900',
      onClick: () => onNavigate('evidence', { filter: 'unclear' }),
    },
    {
      label: 'Missing Decisions',
      value: counts.missingCount ?? 0,
      sub: 'No source evidence found',
      icon: HelpCircle,
      tone: 'border-rose-200 bg-rose-50/70 text-rose-700',
      valueTone: 'text-rose-900',
      onClick: () => onNavigate('evidence', { filter: 'missing' }),
    },
    {
      label: 'Critical Clarifications',
      value: criticalOpen,
      sub: `${unresolvedQuestionsOpen} open questions total`,
      icon: AlertOctagon,
      tone: 'border-brand-200 bg-brand-50/70 text-brand-700',
      valueTone: 'text-navy-900',
      onClick: () => onNavigate('priorities'),
    },
    {
      label: 'Needs Human Review',
      value: counts.humanReviewCount ?? 0,
      sub: 'Subjective or inferred items',
      icon: Eye,
      tone: 'border-accent-200 bg-accent-50/70 text-accent-700',
      valueTone: 'text-accent-900',
      onClick: () => onNavigate('evidence', { filter: 'review' }),
    },
    {
      label: 'Affected Components',
      value: counts.totalAffectedComponents ?? 0,
      sub: `${counts.blockingDecisionCount ?? 0} blocking decision(s)`,
      icon: GitFork,
      tone: 'border-slate-200 bg-white text-navy-700',
      valueTone: 'text-navy-900',
      onClick: () => onNavigate('dependencies'),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Header Banner + Clearly Defined Readiness Index */}
      <div className="surface-card overflow-hidden">
        <div className="grid gap-6 p-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                BriefReady Decision Map
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {analysis?.domain || 'Software Project'}
              </span>
              {counts.unverifiedQuoteCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  <ShieldCheck className="h-3 w-3" />
                  {counts.unverifiedQuoteCount} unverified quote(s) stripped
                </span>
              )}
            </div>

            <h2 className="mt-3 font-display text-2xl font-extrabold text-navy-900">
              {analysis?.projectTitle || 'Project Analysis'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {analysis?.executiveSummary}
            </p>
          </div>

          {/* Transparent Readiness Indicator */}
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Brief Readiness Index
                </span>
                <button
                  type="button"
                  onClick={() => setShowFormula((s) => !s)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  <Info className="h-3.5 w-3.5" />
                  How it&apos;s calculated
                </button>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2.5">
                <span className="font-display text-4xl font-extrabold text-navy-900">
                  {readiness.index}
                </span>
                <span className="text-sm font-semibold text-slate-400">/ 100</span>
                <span className={`ml-auto rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${readinessColor}`}>
                  {readiness.label}
                </span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${Math.max(4, readiness.index)}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-500">
                Measures how complete the brief is — <strong>not</strong> a guessed probability.
              </p>
            </div>
          </div>
        </div>

        {showFormula && (
          <div className="border-t border-slate-200 bg-brand-50/50 px-6 py-4 text-xs leading-relaxed text-navy-800 space-y-2">
            <div>
              <strong className="text-brand-800">Definition &amp; Formula: </strong>
              {readiness.formulaDescription}
            </div>
            {readiness.breakdown && (
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 rounded-lg border border-brand-200/80 bg-white px-3.5 py-2 font-mono text-[11px] text-navy-900">
                <span>Confirmed: <strong className="text-emerald-700">+{readiness.breakdown.confirmedPoints}/{readiness.breakdown.confirmedMax}</strong></span>
                <span>Unclear: <strong className="text-amber-700">+{readiness.breakdown.unclearPoints}/{readiness.breakdown.unclearMax}</strong></span>
                <span>Evidence: <strong className="text-brand-700">+{readiness.breakdown.evidencePoints}/{readiness.breakdown.evidenceMax}</strong></span>
                <span>Blockers: <strong className="text-rose-700">−{readiness.breakdown.blockerPenalty}</strong></span>
                <span>Contradictions: <strong className="text-rose-700">−{readiness.breakdown.contradictionPenalty}</strong></span>
                <span>Total penalty (cap −{readiness.breakdown.penaltyCap}): <strong>−{readiness.breakdown.totalPenalty}</strong></span>
                <span className="ml-auto font-bold text-navy-900">= {readiness.breakdown.finalScore}/100</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className={`group rounded-xl border p-4 text-left transition-all hover:shadow-card-hover ${kpi.tone}`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4" />
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-70" />
              </div>
              <div className={`mt-2.5 font-display text-2xl font-extrabold ${kpi.valueTone}`}>
                {kpi.value}
              </div>
              <div className="text-xs font-semibold text-navy-900">{kpi.label}</div>
              <div className="mt-0.5 text-[10px] leading-tight opacity-80">{kpi.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Contradictions Alert Band (when detected) */}
      {contradictions.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-5">
          <div className="flex items-center gap-2 text-rose-900">
            <Zap className="h-4 w-4 text-rose-600" />
            <h3 className="font-display text-sm font-bold uppercase tracking-wide">
              Contradictions &amp; Feasibility Tensions Detected ({contradictions.length})
            </h3>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {contradictions.map((c) => (
              <div key={c.id} className="rounded-lg border border-rose-200 bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-navy-900">{c.title}</span>
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                    {c.severity}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{c.description}</p>
                {c.resolutionSuggestion && (
                  <p className="mt-2 rounded bg-slate-50 px-2.5 py-1.5 text-[11px] text-navy-800">
                    <strong>Suggested action:</strong> {c.resolutionSuggestion}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Three-Lane Decision Map Board */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Confirmed Lane */}
        <div className="surface-card flex flex-col border-emerald-200/80">
          <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                Confirmed Foundation
              </h3>
            </div>
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              {lanes.confirmed.length}
            </span>
          </div>
          <div className="flex-1 space-y-2 p-3.5">
            {lanes.confirmed.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No unambiguous requirements confirmed yet.
              </p>
            ) : (
              lanes.confirmed.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('evidence', { reqId: item.id })}
                  className="flex w-full items-start justify-between gap-2 rounded-lg border border-slate-200/80 bg-white p-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40"
                >
                  <div>
                    <div className="font-mono text-[10px] font-semibold text-emerald-700">{item.id}</div>
                    <div className="mt-0.5 text-xs font-semibold text-navy-900">{item.title}</div>
                  </div>
                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] capitalize text-slate-600">
                    {item.category.replace('_', ' ')}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Unclear Lane */}
        <div className="surface-card flex flex-col border-amber-200/80">
          <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Unclear / Ambiguous
              </h3>
            </div>
            <span className="rounded-full bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              {lanes.unclear.length}
            </span>
          </div>
          <div className="flex-1 space-y-2 p-3.5">
            {lanes.unclear.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No ambiguous statements flagged.
              </p>
            ) : (
              lanes.unclear.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('evidence', { reqId: item.id })}
                  className="w-full rounded-lg border border-slate-200/80 bg-white p-3 text-left transition hover:border-amber-300 hover:bg-amber-50/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-amber-700">{item.id}</span>
                    {item.blocksProgress && (
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-700">
                        Blocks Build
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-navy-900">{item.title}</div>
                  {item.ambiguityReason && (
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">{item.ambiguityReason}</p>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Missing Lane */}
        <div className="surface-card flex flex-col border-rose-200/80">
          <div className="flex items-center justify-between border-b border-rose-100 bg-rose-50/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-rose-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-900">
                Missing Decisions
              </h3>
            </div>
            <span className="rounded-full bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              {lanes.missing.length}
            </span>
          </div>
          <div className="flex-1 space-y-2 p-3.5">
            {lanes.missing.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No missing critical decisions detected.
              </p>
            ) : (
              lanes.missing.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('evidence', { reqId: item.id })}
                  className="w-full rounded-lg border border-slate-200/80 bg-white p-3 text-left transition hover:border-rose-300 hover:bg-rose-50/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-rose-700">{item.id}</span>
                    {item.blocksProgress && (
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-700">
                        Blocks Build
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-navy-900">{item.title}</div>
                  {item.ambiguityReason && (
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">{item.ambiguityReason}</p>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Blocking Dependency Chains */}
      {lanes.blockingChains.length > 0 && (
        <div className="surface-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">
                Decisions Blocking Progress
              </h3>
              <p className="text-xs text-slate-500">
                Resolve these unresolved items first to unlock downstream architecture and accurate estimates.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dependencies')}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Open Full Dependency Graph
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {lanes.blockingChains.map((chain) => (
              <button
                key={chain.id}
                type="button"
                onClick={() => onNavigate('dependencies', { depId: chain.id })}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition hover:border-brand-300 hover:bg-white hover:shadow-subtle"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-navy-900">{chain.decisionTitle}</span>
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                    {chain.affectedCount} impacts
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {chain.affectedPreview.map((comp) => (
                    <span
                      key={comp}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] text-brand-700">
                  <strong>Clarify first:</strong> {chain.clarifyFirst}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Deduplicated Human Review List (matches KPI count 1-to-1) */}
      {(dm.humanReviewItems?.length > 0) && (
        <div className="surface-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">
                Human Review Queue ({dm.humanReviewItems.length})
              </h3>
              <p className="text-xs text-slate-500">
                {dm.humanReviewDefinition || 'Unique items requiring human sign-off — each REQ-xx counted once.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('evidence', { filter: 'review' })}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Inspect in Evidence Viewer
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {dm.humanReviewItems.map((hr) => (
              <button
                key={hr.id}
                type="button"
                onClick={() => onNavigate('evidence', { reqId: hr.id, filter: 'all' })}
                className="rounded-lg border border-accent-200/80 bg-accent-50/40 p-3 text-left transition hover:border-accent-300 hover:bg-accent-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-accent-700">{hr.id}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600 border border-slate-200">
                    {hr.classification}
                  </span>
                </div>
                <div className="mt-1 text-xs font-bold text-navy-900">{hr.title}</div>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">{hr.reason}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
