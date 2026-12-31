import { useState } from 'react';
import {
  LayoutDashboard,
  Link2,
  GitFork,
  ListChecks,
  FileText,
  Video,
  PlusCircle,
  Save,
  FileDown,
  FolderClock,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Compass,
  Menu,
  X,
  CheckCircle2,
  PlayCircle,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import Logo from './Logo.jsx';
import DecisionMapView from './DecisionMapView.jsx';
import EvidenceViewer from './EvidenceViewer.jsx';
import DependencyView from './DependencyView.jsx';
import PriorityQuestionsView from './PriorityQuestionsView.jsx';
import ProjectBriefView from './ProjectBriefView.jsx';
import TutorialSection from './TutorialSection.jsx';
import AnalysisProgress from './AnalysisProgress.jsx';
import { SAMPLE_REQUESTS } from '../config/samples.js';
import { exportBriefToPdf } from '../services/pdfExport.js';

const MIN_CHARS = 15;
const MAX_CHARS = 15000;

const EMPTY_TAB_META = {
  'decision-map': {
    icon: LayoutDashboard,
    eyebrow: 'Decision Map',
    title: 'Your project snapshot lives here',
    description:
      'Run an analysis on any client message and this view splits everything into three clean lanes — Confirmed, Unclear, and Missing — plus any blockers holding up the build.',
    highlights: [
      'Live counts for confirmed, fuzzy, and missing items',
      'Readiness score backed by a clear formula (not random %)',
      'Instant alerts when two parts of a request clash',
    ],
  },
  evidence: {
    icon: Link2,
    eyebrow: 'Evidence Viewer',
    title: 'Every point linked to their exact words',
    description:
      'Once analyzed, click any extracted item on the right to highlight the exact phrase it came from on the left. Gaps simply say “No supporting evidence found.”',
    highlights: [
      'Side-by-side quote highlighting with character offsets',
      'Server double-checks every quote word-for-word',
      'Filter by Confirmed, Unclear, Missing, or Needs Review',
    ],
  },
  dependencies: {
    icon: GitFork,
    eyebrow: 'Dependencies',
    title: 'Spot the chain reaction before sprint one',
    description:
      'Missing one choice — like payments or logins — rarely stays isolated. Analyze a brief to see an interactive graph showing every module, test, and estimate affected.',
    highlights: [
      'Interactive graph connecting gaps to build areas',
      'Separates confirmed facts from likely knock-on impacts',
      'Shows exactly which choice to settle first',
    ],
  },
  priorities: {
    icon: ListChecks,
    eyebrow: 'Priority Questions',
    title: 'Know what to ask the client first',
    description:
      'Instead of dumping 30 questions on a client, this tab ranks every open question by Scope (30%), Dependencies (30%), Timing (20%), and Risk (20%).',
    highlights: [
      'Visible scoring math you can inspect on every card',
      'Explains what happens if a question goes unanswered',
      'Tick items off as resolved while drafting',
    ],
  },
  brief: {
    icon: FileText,
    eyebrow: 'Project Brief',
    title: 'A clean brief ready to edit and send',
    description:
      'After running a message, you get a complete brief with client-confirmed facts tagged separately from suggestions. Edit inline, save drafts locally, or export a PDF.',
    highlights: [
      'Inline editing with add/remove controls',
      'One-click Copy Markdown & PDF export',
      'Regenerate individual sections without redoing everything',
    ],
  },
};

function TabEmptyState({ tabId, backendStatus, onGoToInput, onLoadSample }) {
  const meta = EMPTY_TAB_META[tabId] || EMPTY_TAB_META['decision-map'];
  const Icon = meta.icon;

  return (
    <div className="mx-auto max-w-2xl py-8 animate-fade-in">
      <div className="surface-card overflow-hidden">
        <div className="bg-navy-950 px-6 py-6 text-white sm:px-8">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/20 text-brand-200">
            <Icon className="h-5 w-5" />
          </div>
          <div className="mt-4 text-xs font-bold uppercase tracking-wider text-brand-200">
            {meta.eyebrow}
          </div>
          <h2 className="mt-1 font-display text-2xl font-extrabold">{meta.title}</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
            {meta.description}
          </p>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <div className="space-y-2.5">
            {meta.highlights.map((line) => (
              <div key={line} className="flex items-start gap-2.5 text-sm text-navy-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{line}</span>
              </div>
            ))}
          </div>

          {backendStatus === 'missing-key' && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Connect Gemini to populate this view with live results</p>
                <p className="mt-0.5 leading-relaxed text-amber-800">
                  Add your key to <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] border border-amber-200">backend/.env</code> as{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] border border-amber-200">GEMINI_API_KEY=your_key</code>{' '}
                  and restart the backend server.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" onClick={onGoToInput} className="btn-brand text-xs sm:text-sm">
              <Sparkles className="h-4 w-4" />
              Write or Paste a Message
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onLoadSample}
              className="btn-secondary text-xs sm:text-sm"
            >
              <PlayCircle className="h-4 w-4 text-brand-600" />
              Load Clothing Store Sample
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Workspace({
  analysis,
  clientRequest,
  setClientRequest,
  projectHint,
  setProjectHint,
  isAnalyzing,
  error,
  onClearError,
  onRunAnalysis,
  onNewAnalysis,
  onUpdateBrief,
  onToggleQuestionResolved,
  onSaveDraft,
  onOpenDrafts,
  draftCount,
  onBackHome,
  onOpenTour,
  backendStatus,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState(analysis ? 'decision-map' : 'input');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [navParams, setNavParams] = useState({});

  const hasResult = Boolean(analysis);

  const handleNavigate = (tab, params = {}) => {
    setNavParams(params);
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = clientRequest.trim();
    if (!trimmed) {
      onNotify?.('Drop in a client message before running analysis.', 'error');
      return;
    }
    if (trimmed.length < MIN_CHARS) {
      onNotify?.(`Give us at least ${MIN_CHARS} characters so there's something real to analyze.`, 'error');
      return;
    }
    const ok = await onRunAnalysis({ clientRequest: trimmed, projectHint: projectHint.trim() });
    if (ok) {
      setActiveTab('decision-map');
      setNavParams({});
    }
  };

  const handleSelectSample = (sample) => {
    setClientRequest(sample.prompt);
    setProjectHint(sample.projectHint || '');
    onClearError?.();
    setActiveTab('input');
    onNotify?.(`Loaded "${sample.label}" — hit Analyze Request to run it.`, 'info');
  };

  const handleExportPdf = () => {
    if (!analysis) return;
    try {
      exportBriefToPdf(analysis);
      onNotify?.('PDF brief downloaded.', 'success');
    } catch {
      onNotify?.('PDF export hit a snag. Try again.', 'error');
    }
  };

  const openQuestionsCount = (analysis?.clarificationQuestions || []).filter((q) => !q.resolved).length;
  const charCount = clientRequest.trim().length;

  // Every sidebar option is ALWAYS active and clickable — never dead or greyed out.
  const navItems = [
    {
      id: 'input',
      label: hasResult ? 'Client Message' : 'New Analysis',
      icon: PlusCircle,
    },
    {
      id: 'decision-map',
      label: 'Decision Map',
      icon: LayoutDashboard,
      badge: hasResult ? `${analysis.decisionMap?.readiness?.index ?? 0}` : null,
    },
    {
      id: 'evidence',
      label: 'Evidence Viewer',
      icon: Link2,
      badge: hasResult ? analysis.requirements?.length : null,
    },
    {
      id: 'dependencies',
      label: 'Dependencies',
      icon: GitFork,
      badge: hasResult ? analysis.dependencies?.length : null,
    },
    {
      id: 'priorities',
      label: 'Priority Questions',
      icon: ListChecks,
      badge: hasResult ? openQuestionsCount : null,
    },
    {
      id: 'brief',
      label: 'Project Brief',
      icon: FileText,
    },
    {
      id: 'tutorial',
      label: 'How to Use',
      icon: Video,
    },
  ];

  const effectiveTab = isAnalyzing ? 'loading' : activeTab;

  const isResultTab = ['decision-map', 'evidence', 'dependencies', 'priorities', 'brief'].includes(effectiveTab);

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <button type="button" onClick={onBackHome} className="focus:outline-none">
          <Logo size="sm" />
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Workspace
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = effectiveTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${active ? 'text-brand-300' : ''}`} />
                {item.label}
              </span>
              {item.badge !== null && item.badge !== undefined ? (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    active ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}

        <div className="pt-5">
          <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Shortcuts
          </div>
          <button
            type="button"
            onClick={onOpenDrafts}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-navy-900"
          >
            <span className="flex items-center gap-2.5">
              <FolderClock className="h-4 w-4" />
              Saved Drafts
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
              {draftCount}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenTour}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-navy-900"
          >
            <Compass className="h-4 w-4" />
            Quick Tour
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back Home
          </button>
        </div>
      </div>

      {/* Status Footer */}
      <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-3">
        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
          <span
            className={`h-2 w-2 rounded-full ${
              backendStatus === 'online'
                ? 'bg-emerald-500'
                : backendStatus === 'missing-key'
                ? 'bg-amber-500'
                : 'bg-rose-500'
            }`}
          />
          <span>
            {backendStatus === 'online'
              ? 'Gemini connected & ready'
              : backendStatus === 'missing-key'
              ? 'Add GEMINI_API_KEY in backend/.env'
              : 'Connecting to backend…'}
          </span>
        </div>
        <p className="mt-1 text-[10px] text-slate-400">Drafts save automatically in this browser.</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-navy-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block lg:sticky lg:top-0 lg:h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-navy-950/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative h-full w-72 bg-white shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-sm font-bold text-navy-900 sm:text-base">
                {analysis?.projectTitle || 'BriefReady Workspace'}
              </h1>
              <p className="hidden truncate text-[11px] text-slate-500 sm:block">
                {hasResult
                  ? `${analysis.domain} · ${analysis.decisionMap?.counts?.confirmedCount ?? 0} confirmed · ${analysis.decisionMap?.counts?.missingCount ?? 0} missing`
                  : "Don't Assume. Analyse. Clarify. Build."}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasResult && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onNewAnalysis();
                    setActiveTab('input');
                  }}
                  className="btn-ghost hidden px-2.5 py-1.5 text-xs sm:inline-flex"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  New
                </button>
                <button
                  type="button"
                  onClick={onSaveDraft}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Save Draft</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="btn-brand px-3 py-1.5 text-xs"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Export PDF</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {/* Error Banner with Retry */}
          {error && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <p className="text-sm font-bold">Couldn&apos;t finish that run</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-rose-800">{error.message}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {error.retryable !== false && clientRequest.trim().length >= MIN_CHARS && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try Again
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClearError}
                  className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* VIEW ROUTING */}
          {effectiveTab === 'loading' && <AnalysisProgress isActive={isAnalyzing} />}

          {effectiveTab === 'input' && (
            <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
              {/* Header */}
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="section-eyebrow">
                    <Sparkles className="h-3.5 w-3.5" />
                    Start Here
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                    Drop in a client message
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Paste whatever the client sent — email, chat, or rough notes. We&apos;ll pull out what&apos;s clear, flag the vague stuff, map dependencies, and rank what to ask first.
                  </p>
                </div>
                {hasResult && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('decision-map')}
                    className="btn-secondary text-xs"
                  >
                    Back to Decision Map →
                  </button>
                )}
              </div>

              {/* Helpful setup banner if Gemini key isn't connected yet */}
              {backendStatus === 'missing-key' && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                  <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-amber-950">One quick step before analyzing: add your Gemini API key</p>
                    <p className="leading-relaxed text-amber-900">
                      We created <code className="rounded border border-amber-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">backend/.env</code> for you. Open it, replace{' '}
                      <code className="rounded border border-amber-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">your_gemini_api_key_here</code>{' '}
                      with your free key from Google AI Studio (<code className="font-mono text-[11px]">aistudio.google.com/app/apikey</code>), and restart the backend server.
                    </p>
                  </div>
                </div>
              )}

              {/* Sample Request Selector */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Or load a sample brief (runs live through the backend)
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {SAMPLE_REQUESTS.map((sample) => {
                    const isSelected = clientRequest.trim() === sample.prompt.trim();
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSelectSample(sample)}
                        className={`flex flex-col rounded-xl border p-4 text-left transition-all ${
                          isSelected
                            ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500/30 shadow-subtle'
                            : 'border-slate-200 bg-white hover:border-brand-300 hover:shadow-subtle'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {sample.badge}
                          </span>
                          <PlayCircle className="h-4 w-4 text-brand-600" />
                        </div>
                        <div className="mt-2 font-display text-sm font-bold text-navy-900">
                          {sample.label}
                        </div>
                        <div className="text-[11px] font-medium text-brand-700">{sample.domain}</div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                          {sample.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Input Form */}
              <form onSubmit={handleSubmit} className="surface-card overflow-hidden">
                <div className="p-5 sm:p-6">
                  <label
                    htmlFor="client-request-input"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Client Message <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="client-request-input"
                    rows={7}
                    value={clientRequest}
                    onChange={(e) => setClientRequest(e.target.value)}
                    maxLength={MAX_CHARS}
                    placeholder="Example: Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks."
                    className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-slate-50/40 p-4 text-sm leading-relaxed text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className={
                        charCount === 0
                          ? 'text-slate-400'
                          : charCount < MIN_CHARS
                          ? 'font-medium text-amber-700'
                          : 'font-medium text-emerald-700'
                      }
                    >
                      {charCount === 0
                        ? `At least ${MIN_CHARS} characters`
                        : charCount < MIN_CHARS
                        ? `${MIN_CHARS - charCount} more character(s) to go`
                        : `${charCount.toLocaleString()} / ${MAX_CHARS.toLocaleString()} characters · Ready`}
                    </span>
                    {clientRequest && (
                      <button
                        type="button"
                        onClick={() => {
                          setClientRequest('');
                          setProjectHint('');
                        }}
                        className="text-xs font-medium text-slate-400 hover:text-rose-600"
                      >
                        Clear text
                      </button>
                    )}
                  </div>

                  {/* Optional Project Context */}
                  <div className="mt-4">
                    <label
                      htmlFor="project-hint-input"
                      className="block text-xs font-semibold text-slate-600"
                    >
                      Extra Context{' '}
                      <span className="font-normal text-slate-400">(optional — never treated as a client quote)</span>
                    </label>
                    <input
                      id="project-hint-input"
                      type="text"
                      value={projectHint}
                      onChange={(e) => setProjectHint(e.target.value)}
                      maxLength={200}
                      placeholder="e.g., Who it's for, industry, or tools they already use"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Your API key stays strictly on the backend</span>
                  </div>
                  <button
                    type="submit"
                    disabled={isAnalyzing || charCount < MIN_CHARS}
                    className="btn-brand px-6 py-2.5 text-sm"
                  >
                    <Sparkles className="h-4 w-4" />
                    Analyze Request
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Result tabs: show live view if analyzed, otherwise crisp interactive empty state */}
          {isResultTab && !hasResult && (
            <TabEmptyState
              tabId={effectiveTab}
              backendStatus={backendStatus}
              onGoToInput={() => handleNavigate('input')}
              onLoadSample={() => handleSelectSample(SAMPLE_REQUESTS[0])}
            />
          )}

          {effectiveTab === 'decision-map' && hasResult && (
            <DecisionMapView analysis={analysis} onNavigate={handleNavigate} />
          )}

          {effectiveTab === 'evidence' && hasResult && (
            <EvidenceViewer
              analysis={analysis}
              initialFilter={navParams.filter || 'all'}
              initialReqId={navParams.reqId || null}
            />
          )}

          {effectiveTab === 'dependencies' && hasResult && (
            <DependencyView
              analysis={analysis}
              initialDepId={navParams.depId || null}
              onJumpToReq={(reqId) => handleNavigate('evidence', { reqId, filter: 'all' })}
            />
          )}

          {effectiveTab === 'priorities' && hasResult && (
            <PriorityQuestionsView
              analysis={analysis}
              onToggleResolved={onToggleQuestionResolved}
              onJumpToReq={(reqId) => handleNavigate('evidence', { reqId, filter: 'all' })}
            />
          )}

          {effectiveTab === 'brief' && hasResult && (
            <ProjectBriefView
              analysis={analysis}
              onUpdateBrief={onUpdateBrief}
              onSaveDraft={onSaveDraft}
              onNotify={onNotify}
            />
          )}

          {effectiveTab === 'tutorial' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h2 className="font-display text-2xl font-extrabold text-navy-900">
                  See BriefReady in action
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  An 80-second step-by-step walkthrough with full script and recording notes.
                </p>
              </div>
              <TutorialSection compact />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
