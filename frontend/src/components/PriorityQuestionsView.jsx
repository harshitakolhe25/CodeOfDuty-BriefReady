import { useMemo, useState } from 'react';
import {
  ListChecks,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Calculator,
  ArrowRight,
} from 'lucide-react';
import { PriorityBadge } from './StatusBadge.jsx';

export default function PriorityQuestionsView({
  analysis,
  onToggleResolved,
  onJumpToReq,
}) {
  const questions = analysis?.clarificationQuestions || [];
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterState, setFilterState] = useState('all'); // all | open | resolved
  const [expandedId, setExpandedId] = useState(questions[0]?.id || null);

  const stats = useMemo(() => {
    const resolved = questions.filter((q) => q.resolved).length;
    const criticalOpen = questions.filter((q) => q.priority === 'Critical' && !q.resolved).length;
    return {
      total: questions.length,
      resolved,
      open: questions.length - resolved,
      criticalOpen,
    };
  }, [questions]);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (filterPriority !== 'All' && q.priority !== filterPriority) return false;
      if (filterState === 'open' && q.resolved) return false;
      if (filterState === 'resolved' && !q.resolved) return false;
      return true;
    });
  }, [questions, filterPriority, filterState]);

  const completionPct = stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Transparent Formula Banner */}
      <div className="surface-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-brand-600" />
              <h2 className="font-display text-base font-bold text-navy-900">
                Priority Questions
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Every score is calculated on our backend using visible weights — no random numbers. Tick off questions as the client gets back to you.
            </p>
          </div>

          <div className="min-w-[200px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center justify-between gap-4 text-xs font-semibold text-navy-900">
              <span>Resolved Progress</span>
              <span className="shrink-0 font-mono text-brand-700">
                {stats.resolved}/{stats.total} ({completionPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[10px] text-slate-500">
              {stats.criticalOpen} critical question(s) still open
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 bg-brand-50/50 px-5 py-2.5 text-[11px] text-navy-800">
          <span className="inline-flex items-center gap-1.5 font-bold text-brand-800">
            <Calculator className="h-3.5 w-3.5" />
            Scoring Rubric:
          </span>
          <span>Scope Impact <strong>30%</strong></span>
          <span>Technical Dependencies <strong>30%</strong></span>
          <span>Implementation Importance <strong>20%</strong></span>
          <span>Assumption Risk <strong>20%</strong></span>
          <span className="text-slate-500">
            (Critical ≥80 · High ≥60 · Medium ≥40 · Low &lt;40)
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Critical', 'High', 'Medium', 'Low'].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setFilterPriority(tier)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filterPriority === tier
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {[
            { id: 'all', label: `All (${stats.total})` },
            { id: 'open', label: `Open (${stats.open})` },
            { id: 'resolved', label: `Resolved (${stats.resolved})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterState(tab.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                filterState === tab.id
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="surface-card p-8 text-center text-xs text-slate-500">
            No questions match the selected filters.
          </div>
        ) : (
          filtered.map((q, index) => {
            const expanded = expandedId === q.id;
            const factorEntries = q.factors ? Object.values(q.factors) : [];
            return (
              <div
                key={q.id}
                className={`surface-card overflow-hidden transition-all ${
                  q.resolved ? 'border-emerald-200/80 bg-emerald-50/20 opacity-85' : ''
                }`}
              >
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                  {/* Resolve Toggle */}
                  <button
                    type="button"
                    onClick={() => onToggleResolved(q.id)}
                    className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-transparent p-1 text-slate-400 transition hover:bg-slate-100 hover:text-emerald-600"
                    title={q.resolved ? 'Mark as unresolved' : 'Mark as resolved'}
                    aria-label={q.resolved ? `Mark ${q.id} unresolved` : `Mark ${q.id} resolved`}
                  >
                    {q.resolved ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  {/* Main Body */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        #{index + 1} · {q.id}
                      </span>
                      <PriorityBadge priority={q.priority} score={q.score} />
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {q.relatedDecisionTitle}
                      </span>
                      {q.resolved && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                          Resolved
                        </span>
                      )}
                    </div>

                    <h3
                      className={`mt-2 font-display text-base font-bold ${
                        q.resolved ? 'line-through text-slate-500' : 'text-navy-900'
                      }`}
                    >
                      {q.question}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      <strong className="text-navy-900">Why it matters: </strong>
                      {q.whyItMatters}
                    </p>

                    <p className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-800">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                      <span>
                        <strong>If unanswered: </strong>
                        {q.consequenceIfUnanswered}
                      </span>
                    </p>

                    {/* Suggested options chips */}
                    {q.suggestedOptions?.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          Example options (not selected):
                        </span>
                        {q.suggestedOptions.map((opt) => (
                          <span
                            key={opt}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Action footer */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {(q.relatedRequirementIds || []).map((rid) => (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => onJumpToReq && onJumpToReq(rid)}
                            className="inline-flex items-center gap-1 rounded bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            {rid}
                            <ArrowRight className="h-2.5 w-2.5" />
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleResolved(q.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                            q.resolved
                              ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          {q.resolved ? 'Reopen' : 'Mark Resolved'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedId(expanded ? null : q.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {expanded ? (
                            <>
                              Hide Score Breakdown <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Score Breakdown <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded 4-factor scoring breakdown */}
                {expanded && (
                  <div className="border-t border-slate-200 bg-slate-50/80 p-4 animate-fade-in">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Transparent 4-Factor Score Breakdown
                      </span>
                      <code className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-navy-900">
                        {q.formulaExplanation}
                      </code>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {factorEntries.map((factor) => {
                        const pct = Math.round((factor.rating / 5) * 100);
                        return (
                          <div key={factor.label} className="rounded-lg border border-slate-200 bg-white p-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-navy-900">
                                {factor.label}{' '}
                                <span className="font-normal text-slate-400">
                                  ({Math.round(factor.weight * 100)}%)
                                </span>
                              </span>
                              <span className="font-mono font-bold text-brand-700">
                                {factor.rating}/5
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-brand-600"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                              {factor.reason}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
