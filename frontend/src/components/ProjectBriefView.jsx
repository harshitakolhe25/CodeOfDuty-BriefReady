import { useState } from 'react';
import {
  Copy,
  Check,
  FileDown,
  Save,
  RefreshCw,
  Loader2,
  Plus,
  Trash2,
  Edit3,
  FileText,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { ProvenanceBadge, ClassificationBadge, PriorityBadge } from './StatusBadge.jsx';
import { buildBriefMarkdown, exportBriefToPdf } from '../services/pdfExport.js';
import { regenerateBriefSection } from '../services/api.js';

export default function ProjectBriefView({
  analysis,
  onUpdateBrief,
  onSaveDraft,
  onNotify,
}) {
  const brief = analysis?.brief || {};
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(null);
  const [regenError, setRegenError] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const patchBrief = (partial) => {
    onUpdateBrief({
      ...brief,
      ...partial,
    });
  };

  const handleCopyMarkdown = async () => {
    const md = buildBriefMarkdown(analysis);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      onNotify?.('Project brief copied to clipboard as Markdown.', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Could not access clipboard. Try exporting as PDF instead.', 'error');
    }
  };

  const handleExportPdf = () => {
    try {
      exportBriefToPdf(analysis);
      onNotify?.('PDF project brief downloaded.', 'success');
    } catch {
      onNotify?.('PDF export failed. Please try again.', 'error');
    }
  };

  const handleRegenerate = async (section) => {
    setRegenerating(section);
    setRegenError(null);
    try {
      const result = await regenerateBriefSection({
        clientRequest: analysis.originalRequest,
        section,
        currentContext: {
          projectTitle: brief.projectTitle,
          domain: brief.domain,
          confirmedCount: analysis.decisionMap?.counts?.confirmedCount,
          unresolvedDecisions: (brief.unresolvedDecisions || []).slice(0, 6).map((u) => u.title),
        },
      });

      if (section === 'overview' && result.textContent) {
        patchBrief({ overview: result.textContent });
      } else if (section === 'businessObjective' && result.textContent) {
        patchBrief({ businessObjective: result.textContent });
      } else if (section === 'timelineAssessment' && result.textContent) {
        patchBrief({ timelineAssessment: result.textContent });
      } else if (section === 'risks' && Array.isArray(result.listItems)) {
        patchBrief({
          risks: result.listItems.map((r, i) => ({
            id: `RISK-${Date.now()}-${i}`,
            title: r.title || r.text || `Risk ${i + 1}`,
            description: r.description || '',
            severity: ['high', 'medium', 'low'].includes(r.severity) ? r.severity : 'medium',
            mitigation: r.mitigation || '',
          })),
        });
      } else if (section === 'deliverables' && Array.isArray(result.listItems)) {
        patchBrief({
          deliverables: result.listItems.map((d, i) => ({
            id: `DEL-${Date.now()}-${i}`,
            text: d.text || d.title || '',
            source: d.source === 'client_confirmed' ? 'client_confirmed' : 'ai_proposed',
          })),
        });
      } else if (section === 'acceptanceCriteria' && Array.isArray(result.listItems)) {
        patchBrief({
          acceptanceCriteria: result.listItems.map((ac, i) => ({
            id: `AC-${Date.now()}-${i}`,
            text: ac.text || ac.title || '',
            source: ac.source === 'client_supplied' ? 'client_supplied' : 'ai_proposed',
          })),
        });
      }

      onNotify?.(`Regenerated "${section}" section via Gemini.`, 'success');
    } catch (err) {
      setRegenError(err.message || 'Could not regenerate section.');
    } finally {
      setRegenerating(null);
    }
  };

  const updateTaggedItem = (field, idx, newText) => {
    const list = [...(brief[field] || [])];
    list[idx] = { ...list[idx], text: newText };
    patchBrief({ [field]: list });
  };

  const removeTaggedItem = (field, idx) => {
    const list = (brief[field] || []).filter((_, i) => i !== idx);
    patchBrief({ [field]: list });
  };

  const addTaggedItem = (field, defaultSource = 'client_confirmed') => {
    const list = [...(brief[field] || [])];
    list.push({
      id: `ITEM-${Date.now()}`,
      text: 'New item — click to edit',
      source: defaultSource,
      reqId: null,
    });
    patchBrief({ [field]: list });
  };

  const RegenButton = ({ section }) => (
    <button
      type="button"
      onClick={() => handleRegenerate(section)}
      disabled={regenerating !== null}
      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-brand-300 hover:text-brand-700 disabled:opacity-50"
      title={`Regenerate ${section} with Gemini`}
    >
      {regenerating === section ? (
        <Loader2 className="h-3 w-3 animate-spin text-brand-600" />
      ) : (
        <RefreshCw className="h-3 w-3" />
      )}
      {regenerating === section ? 'Updating…' : 'Regenerate'}
    </button>
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Toolbar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-brand-600" />
            <h2 className="font-display text-base font-bold text-navy-900">
              Project Brief
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Facts confirmed by the client stay clearly tagged separately from our suggestions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditMode((e) => !e)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              editMode
                ? 'border-brand-500 bg-brand-50 text-brand-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Edit3 className="mr-1.5 inline h-3.5 w-3.5" />
            {editMode ? 'Editing Active' : 'Enable Inline Edit'}
          </button>
          <button type="button" onClick={onSaveDraft} className="btn-secondary px-3 py-1.5 text-xs">
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button type="button" onClick={handleCopyMarkdown} className="btn-secondary px-3 py-1.5 text-xs">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy Markdown'}
          </button>
          <button type="button" onClick={handleExportPdf} className="btn-brand px-3.5 py-1.5 text-xs">
            <FileDown className="h-3.5 w-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      {regenError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            {regenError}
          </span>
          <button type="button" onClick={() => setRegenError(null)} className="font-semibold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Document Sheet */}
      <div className="surface-card mx-auto max-w-4xl overflow-hidden border-slate-200">
        {/* Document Header */}
        <div className="border-b border-slate-200 bg-navy-950 p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-200">
            <span className="font-mono uppercase tracking-widest">BriefReady · Project Brief</span>
            <span>{brief.domain || analysis?.domain}</span>
          </div>
          {editMode ? (
            <input
              type="text"
              value={brief.projectTitle || ''}
              onChange={(e) => patchBrief({ projectTitle: e.target.value })}
              className="mt-3 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 font-display text-2xl font-extrabold text-white focus:border-brand-400 focus:outline-none"
            />
          ) : (
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              {brief.projectTitle || analysis?.projectTitle}
            </h1>
          )}
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-300">
            <span>Readiness: <strong className="text-white">{analysis?.decisionMap?.readiness?.index ?? '—'}/100</strong></span>
            <span>•</span>
            <span>Confirmed: <strong className="text-emerald-300">{analysis?.decisionMap?.counts?.confirmedCount ?? 0}</strong></span>
            <span>•</span>
            <span>Unclear: <strong className="text-amber-300">{analysis?.decisionMap?.counts?.unclearCount ?? 0}</strong></span>
            <span>•</span>
            <span>Missing: <strong className="text-rose-300">{analysis?.decisionMap?.counts?.missingCount ?? 0}</strong></span>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {/* 1. Overview */}
          <section className="p-6 sm:px-8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-navy-900">1. Project Overview</h3>
              <RegenButton section="overview" />
            </div>
            {editMode ? (
              <textarea
                rows={4}
                value={brief.overview || ''}
                onChange={(e) => patchBrief({ overview: e.target.value })}
                className="mt-3 w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed text-navy-900 focus:border-brand-500 focus:outline-none"
              />
            ) : (
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{brief.overview || '—'}</p>
            )}
          </section>

          {/* 2. Business Objective */}
          <section className="p-6 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h3 className="font-display text-base font-bold text-navy-900">2. Business Objective</h3>
                <ProvenanceBadge source={brief.businessObjectiveSource} />
              </div>
              <RegenButton section="businessObjective" />
            </div>
            {editMode ? (
              <textarea
                rows={3}
                value={brief.businessObjective || ''}
                onChange={(e) => patchBrief({ businessObjective: e.target.value })}
                className="mt-3 w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed text-navy-900 focus:border-brand-500 focus:outline-none"
              />
            ) : (
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                {brief.businessObjective || 'No explicit business objective stated.'}
              </p>
            )}
          </section>

          {/* 3. Confirmed Requirements */}
          <section className="p-6 sm:px-8">
            <div className="flex items-center gap-2.5">
              <h3 className="font-display text-base font-bold text-navy-900">
                3. Confirmed Requirements
              </h3>
              <ProvenanceBadge source="client_confirmed" />
            </div>
            {!brief.confirmedRequirements?.length ? (
              <p className="mt-2.5 text-xs text-slate-500">
                No unambiguous requirements were directly confirmed in the original request.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {brief.confirmedRequirements.map((req) => (
                  <li
                    key={req.id}
                    className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 px-4 py-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-navy-900">
                        <span className="mr-1.5 font-mono text-xs text-emerald-700">{req.id}</span>
                        {req.title}
                      </span>
                      {req.verifiedInSource && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" /> Verified Quote
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{req.text}</p>
                    {req.sourcePhrase && (
                      <p className="mt-1 text-[11px] italic text-emerald-800">
                        Evidence: &ldquo;{req.sourcePhrase}&rdquo;
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 4 & 5. Functional & Non-Functional Requirements */}
          {['functionalRequirements', 'nonFunctionalRequirements'].map((field, fIdx) => {
            const items = brief[field] || [];
            const title =
              field === 'functionalRequirements'
                ? '4. Functional Requirements'
                : '5. Non-Functional Requirements';
            return (
              <section key={field} className="p-6 sm:px-8">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-navy-900">{title}</h3>
                  {editMode && (
                    <button
                      type="button"
                      onClick={() =>
                        addTaggedItem(field, fIdx === 0 ? 'needs_clarification' : 'ai_proposed')
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
                    >
                      <Plus className="h-3 w-3" /> Add Item
                    </button>
                  )}
                </div>
                {items.length === 0 ? (
                  <p className="mt-2.5 text-xs text-slate-500">None explicitly supplied.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {items.map((item, idx) => (
                      <li
                        key={item.id || idx}
                        className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          {editMode ? (
                            <input
                              type="text"
                              value={item.text}
                              onChange={(e) => updateTaggedItem(field, idx, e.target.value)}
                              className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-navy-900 focus:border-brand-500 focus:outline-none"
                            />
                          ) : (
                            <span className="text-sm text-navy-900">{item.text}</span>
                          )}
                          {item.provenanceNote && (
                            <p className="mt-1 text-[11px] italic text-accent-700">
                              {item.provenanceNote}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <ProvenanceBadge source={item.source} />
                          {editMode && (
                            <button
                              type="button"
                              onClick={() => removeTaggedItem(field, idx)}
                              className="text-slate-400 hover:text-rose-600"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}

          {/* 6. Constraints & Timeline */}
          <section className="p-6 sm:px-8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-navy-900">
                6. Project Constraints &amp; Stated Timeline
              </h3>
              <RegenButton section="timelineAssessment" />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Stated Timeline
                </div>
                {editMode ? (
                  <input
                    type="text"
                    value={brief.statedTimeline || ''}
                    placeholder="Not specified by client"
                    onChange={(e) => patchBrief({ statedTimeline: e.target.value || null })}
                    className="mt-1.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-sm font-semibold text-navy-900 focus:border-brand-500 focus:outline-none"
                  />
                ) : (
                  <p className="mt-1 text-sm font-bold text-navy-900">
                    {brief.statedTimeline || 'Not specified by client'}
                  </p>
                )}
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Feasibility Assessment
                  </span>
                  <ProvenanceBadge source="ai_inferred" />
                </div>
                {editMode ? (
                  <textarea
                    rows={3}
                    value={brief.timelineAssessment || ''}
                    onChange={(e) => patchBrief({ timelineAssessment: e.target.value })}
                    className="mt-1.5 w-full rounded border border-amber-300 bg-white px-2 py-1 text-xs text-navy-900 focus:border-brand-500 focus:outline-none"
                  />
                ) : (
                  <p className="mt-1 text-xs leading-relaxed text-amber-950">
                    {brief.timelineAssessment}
                  </p>
                )}
              </div>
            </div>
            {(brief.constraints || []).length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {brief.constraints.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            )}
          </section>

          {/* 7. Unresolved Decisions & Dependencies */}
          <section className="p-6 sm:px-8">
            <h3 className="font-display text-base font-bold text-navy-900">
              7. Unresolved Decisions &amp; Key Dependencies
            </h3>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {(brief.unresolvedDecisions || []).map((u) => (
                <div key={u.id} className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-500">{u.id}</span>
                    <ClassificationBadge status={u.status} size="xs" />
                  </div>
                  <div className="mt-1 text-xs font-bold text-navy-900">{u.title}</div>
                  <p className="mt-0.5 text-[11px] text-slate-600">{u.reason}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 8. Risks */}
          <section className="p-6 sm:px-8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-navy-900">8. Risks &amp; Mitigations</h3>
              <RegenButton section="risks" />
            </div>
            <div className="mt-3 space-y-2.5">
              {(brief.risks || []).map((r, idx) => (
                <div key={r.id || idx} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-navy-900">{r.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        r.severity === 'high'
                          ? 'bg-rose-100 text-rose-700'
                          : r.severity === 'low'
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{r.description}</p>
                  {r.mitigation && (
                    <p className="mt-1.5 text-[11px] text-brand-800">
                      <strong>Mitigation: </strong>
                      {r.mitigation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 9. Deliverables */}
          <section className="p-6 sm:px-8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-navy-900">9. Deliverables</h3>
              <div className="flex items-center gap-2">
                {editMode && (
                  <button
                    type="button"
                    onClick={() => addTaggedItem('deliverables', 'ai_proposed')}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-brand-700"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                )}
                <RegenButton section="deliverables" />
              </div>
            </div>
            <ul className="mt-3 space-y-2">
              {(brief.deliverables || []).map((d, idx) => (
                <li
                  key={d.id || idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-3.5 py-2.5"
                >
                  {editMode ? (
                    <input
                      type="text"
                      value={d.text}
                      onChange={(e) => updateTaggedItem('deliverables', idx, e.target.value)}
                      className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs text-navy-900 focus:border-brand-500 focus:outline-none"
                    />
                  ) : (
                    <span className="text-sm text-navy-900">{d.text}</span>
                  )}
                  <div className="flex items-center gap-2">
                    <ProvenanceBadge source={d.source} />
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => removeTaggedItem('deliverables', idx)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* 10. Prioritized Client Questions */}
          <section className="p-6 sm:px-8">
            <h3 className="font-display text-base font-bold text-navy-900">
              10. Prioritized Client Clarification Questions
            </h3>
            <div className="mt-3 space-y-2">
              {(analysis?.clarificationQuestions || []).map((q) => (
                <div
                  key={q.id}
                  className={`flex flex-wrap items-start justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                    q.resolved
                      ? 'border-emerald-200 bg-emerald-50/40 text-slate-500 line-through'
                      : 'border-slate-200 bg-white text-navy-900'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="mr-1.5 font-mono font-bold text-slate-400">{q.id}</span>
                    <span className="font-semibold">{q.question}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <PriorityBadge priority={q.priority} score={q.score} />
                    {q.resolved && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700 no-underline">
                        Resolved
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 11. Acceptance Criteria */}
          <section className="p-6 sm:px-8">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-navy-900">
                  11. Acceptance Criteria
                </h3>
                <p className="text-[11px] text-slate-500">
                  Criteria marked &ldquo;AI-Proposed&rdquo; require client approval before sprint commitment.
                </p>
              </div>
              <RegenButton section="acceptanceCriteria" />
            </div>
            <ul className="mt-3 space-y-2">
              {(brief.acceptanceCriteria || []).map((ac, idx) => (
                <li
                  key={ac.id || idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-3.5 py-2.5"
                >
                  {editMode ? (
                    <input
                      type="text"
                      value={ac.text}
                      onChange={(e) => updateTaggedItem('acceptanceCriteria', idx, e.target.value)}
                      className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs text-navy-900 focus:border-brand-500 focus:outline-none"
                    />
                  ) : (
                    <span className="text-sm text-navy-900">{ac.text}</span>
                  )}
                  <div className="flex items-center gap-2">
                    <ProvenanceBadge source={ac.source} />
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => removeTaggedItem('acceptanceCriteria', idx)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  {ac.provenanceNote && (
                    <p className="w-full text-[11px] italic text-accent-700">{ac.provenanceNote}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
