import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Link2,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Eye,
  Quote,
  MousePointerClick,
} from 'lucide-react';
import { ClassificationBadge, EvidenceTypeBadge } from './StatusBadge.jsx';

/**
 * Splits original clientRequest into clean non-overlapping text segments so
 * every verified quote can be rendered inline and highlighted interactively.
 */
function buildTextSegments(text, requirements, selectedReqId) {
  const verified = requirements
    .filter(
      (r) =>
        r.verifiedInSource &&
        Number.isInteger(r.startIndex) &&
        Number.isInteger(r.endIndex) &&
        r.startIndex >= 0 &&
        r.endIndex <= text.length &&
        r.endIndex > r.startIndex
    )
    .sort(
      (a, b) =>
        (a.endIndex - a.startIndex) - (b.endIndex - b.startIndex) ||
        a.startIndex - b.startIndex
    );

  // If the user selected a specific requirement, prioritize its span on top of overlaps
  const activeSpan = selectedReqId ? verified.find((r) => r.id === selectedReqId) : null;
  const chosen = [];
  if (activeSpan) {
    chosen.push(activeSpan);
  }
  for (const cand of verified) {
    if (activeSpan && cand.id === activeSpan.id) continue;
    const overlaps = chosen.some(
      (c) => !(cand.endIndex <= c.startIndex || cand.startIndex >= c.endIndex)
    );
    if (!overlaps) {
      chosen.push(cand);
    }
  }
  chosen.sort((a, b) => a.startIndex - b.startIndex);

  const segments = [];
  let cursor = 0;
  for (const req of chosen) {
    if (req.startIndex > cursor) {
      segments.push({
        type: 'text',
        content: text.slice(cursor, req.startIndex),
        key: `t-${cursor}`,
      });
    }
    segments.push({
      type: 'highlight',
      content: text.slice(req.startIndex, req.endIndex),
      req,
      key: `h-${req.id}-${req.startIndex}`,
    });
    cursor = req.endIndex;
  }
  if (cursor < text.length) {
    segments.push({
      type: 'text',
      content: text.slice(cursor),
      key: `t-${cursor}-end`,
    });
  }
  return segments;
}

export default function EvidenceViewer({ analysis, initialFilter = 'all', initialReqId = null }) {
  const originalRequest = analysis?.originalRequest || '';
  const requirements = analysis?.requirements || [];

  const [filter, setFilter] = useState(initialFilter);
  const [selectedId, setSelectedId] = useState(initialReqId || requirements[0]?.id || null);
  const highlightRefs = useRef({});

  useEffect(() => {
    if (initialFilter) setFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    if (initialReqId) setSelectedId(initialReqId);
  }, [initialReqId]);

  const filteredRequirements = useMemo(() => {
    if (filter === 'all') return requirements;
    if (filter === 'review') return requirements.filter((r) => r.needsHumanReview);
    return requirements.filter((r) => r.classification === filter);
  }, [requirements, filter]);

  const selectedReq = requirements.find((r) => r.id === selectedId) || null;

  const segments = useMemo(
    () => buildTextSegments(originalRequest, requirements, selectedId),
    [originalRequest, requirements, selectedId]
  );

  // Smooth-scroll left panel phrase into view whenever user picks a requirement on right
  const handleSelectRequirement = (reqId) => {
    setSelectedId(reqId);
    setTimeout(() => {
      const el = highlightRefs.current[reqId];
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 40);
  };

  const counts = {
    all: requirements.length,
    confirmed: requirements.filter((r) => r.classification === 'confirmed').length,
    unclear: requirements.filter((r) => r.classification === 'unclear').length,
    missing: requirements.filter((r) => r.classification === 'missing').length,
    review: requirements.filter((r) => r.needsHumanReview).length,
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header & Filter Bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-brand-600" />
            <h2 className="font-display text-base font-bold text-navy-900">
              Evidence Viewer
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Click any item on the right to highlight the exact words on the left. Missing points never get invented quotes.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'confirmed', label: `Confirmed (${counts.confirmed})` },
            { id: 'unclear', label: `Unclear (${counts.unclear})` },
            { id: 'missing', label: `Missing (${counts.missing})` },
            { id: 'review', label: `Human Review (${counts.review})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Panel Evidence Viewer */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* LEFT PANEL: Original Client Request with Highlighted Phrases */}
        <div className="lg:col-span-5">
          <div className="surface-card lg:sticky lg:top-20 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Original Client Request
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-600">
                <MousePointerClick className="h-3.5 w-3.5" />
                Click highlights
              </span>
            </div>

            <div className="max-h-[420px] overflow-y-auto p-5 text-[15px] leading-8 text-navy-900 whitespace-pre-wrap">
              {segments.map((seg) => {
                if (seg.type === 'text') {
                  return <span key={seg.key}>{seg.content}</span>;
                }
                const isSelected = seg.req.id === selectedId;
                const cls =
                  seg.req.classification === 'confirmed'
                    ? 'evidence-highlight-confirmed'
                    : 'evidence-highlight-unclear';
                return (
                  <mark
                    key={seg.key}
                    ref={(el) => {
                      highlightRefs.current[seg.req.id] = el;
                    }}
                    onClick={() => setSelectedId(seg.req.id)}
                    title={`${seg.req.id}: ${seg.req.title}`}
                    className={`${cls} ${isSelected ? 'evidence-highlight-active animate-evidence-pulse' : ''}`}
                  >
                    {seg.content}
                  </mark>
                );
              })}
            </div>

            {/* Color legend */}
            <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Confirmed Evidence
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Ambiguous Phrase
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm border-2 border-brand-600 bg-transparent" /> Active Link
              </span>
            </div>

            {/* Active Requirement Detail Banner */}
            {selectedReq && (
              <div className="border-t border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    Selected: {selectedReq.id}
                  </span>
                  <ClassificationBadge status={selectedReq.classification} size="xs" />
                </div>
                <p className="mt-1.5 text-sm font-bold text-navy-900">{selectedReq.title}</p>

                {selectedReq.verifiedInSource && selectedReq.sourcePhrase ? (
                  <div className="mt-2.5 rounded-lg border border-brand-200 bg-brand-50/60 px-3 py-2">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-brand-700">
                      <span className="inline-flex items-center gap-1">
                        <Quote className="h-3 w-3" /> Verified Verbatim Phrase
                      </span>
                      <span className="font-mono">
                        chars {selectedReq.startIndex}–{selectedReq.endIndex}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium italic text-navy-900">
                      &ldquo;{selectedReq.sourcePhrase}&rdquo;
                    </p>
                  </div>
                ) : (
                  <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                    <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>{selectedReq.noEvidenceText || 'No supporting evidence found.'}</span>
                  </div>
                )}

                {selectedReq.evidenceWarning && (
                  <p className="mt-2 text-[11px] leading-relaxed text-amber-800">
                    <strong>Audit note:</strong> {selectedReq.evidenceWarning}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Extracted Requirements */}
        <div className="space-y-3 lg:col-span-7">
          {filteredRequirements.length === 0 ? (
            <div className="surface-card p-10 text-center">
              <p className="text-sm font-semibold text-navy-900">No requirements match this filter.</p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="btn-secondary mt-3 text-xs"
              >
                Show All Requirements
              </button>
            </div>
          ) : (
            filteredRequirements.map((req) => {
              const isSelected = req.id === selectedId;
              return (
                <article
                  key={req.id}
                  onClick={() => handleSelectRequirement(req.id)}
                  className={`cursor-pointer rounded-xl border bg-white p-4 transition-all ${
                    isSelected
                      ? 'border-brand-500 shadow-card-hover ring-1 ring-brand-500/30'
                      : 'border-slate-200/90 shadow-subtle hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-navy-800">
                        {req.id}
                      </span>
                      <ClassificationBadge status={req.classification} />
                      <EvidenceTypeBadge
                        evidenceType={req.evidenceType}
                        verifiedInSource={req.verifiedInSource}
                      />
                    </div>
                    <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      {req.category.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-sm font-bold text-navy-900">
                    {req.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{req.description}</p>

                  {/* Source Phrase / Missing Evidence Box */}
                  {req.verifiedInSource && req.sourcePhrase ? (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-500">Source phrase: </span>
                        <span className="font-medium italic text-navy-900">&ldquo;{req.sourcePhrase}&rdquo;</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200/90 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700">
                      <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{req.noEvidenceText || 'No supporting evidence found.'}</span>
                    </div>
                  )}

                  {/* Interpretation & Ambiguity Reason */}
                  <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 text-xs">
                    <p className="text-slate-600">
                      <strong className="text-navy-900">Interpretation: </strong>
                      {req.interpretation}
                    </p>
                    {req.ambiguityReason && (
                      <p className="flex items-start gap-1.5 text-amber-800">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>
                          <strong>Why unclear/missing: </strong>
                          {req.ambiguityReason}
                        </span>
                      </p>
                    )}
                    {req.needsHumanReview && (
                      <p className="inline-flex items-center gap-1.5 rounded-md border border-accent-200 bg-accent-50 px-2 py-0.5 text-[11px] font-medium text-accent-800">
                        <Eye className="h-3 w-3" />
                        Human review recommended{req.humanReviewReason ? `: ${req.humanReviewReason}` : ''}
                      </p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
