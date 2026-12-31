import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import LandingPage from './components/LandingPage.jsx';
import Workspace from './components/Workspace.jsx';
import DraftsDrawer from './components/DraftsDrawer.jsx';
import JudgeTourModal from './components/JudgeTourModal.jsx';
import { SAMPLE_REQUESTS } from './config/samples.js';
import { checkBackendHealth, analyzeClientRequest } from './services/api.js';
import {
  loadSavedDrafts,
  saveDraft,
  deleteDraft,
  loadActiveSession,
  saveActiveSession,
  clearActiveSession,
  hasSeenTour,
  markTourSeen,
} from './services/storage.js';

export default function App() {
  const [view, setView] = useState('landing'); // landing | workspace
  const [clientRequest, setClientRequest] = useState('');
  const [projectHint, setProjectHint] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // checking | online | missing-key | offline
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // Hydrate LocalStorage saved drafts & active session on mount
  useEffect(() => {
    setDrafts(loadSavedDrafts());
    const active = loadActiveSession();
    if (active?.clientRequest) {
      setClientRequest(active.clientRequest);
    }
    if (active?.projectHint) {
      setProjectHint(active.projectHint);
    }
    if (active?.analysis) {
      setAnalysis(active.analysis);
    }
  }, []);

  // Check backend health once on load
  useEffect(() => {
    let mounted = true;
    checkBackendHealth()
      .then((res) => {
        if (!mounted) return;
        setBackendStatus(res?.ai?.configured ? 'online' : 'missing-key');
      })
      .catch(() => {
        if (!mounted) return;
        setBackendStatus('offline');
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-persist active session in LocalStorage so refreshes never lose work
  useEffect(() => {
    if (!clientRequest && !analysis) return;
    saveActiveSession({
      clientRequest,
      projectHint,
      analysis,
    });
  }, [clientRequest, projectHint, analysis]);

  const handleOpenWorkspace = () => {
    setView('workspace');
    if (!hasSeenTour() && !analysis) {
      setTourOpen(true);
      markTourSeen();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrySample = (sampleId = 'ecommerce-clothing') => {
    const sample = SAMPLE_REQUESTS.find((s) => s.id === sampleId) || SAMPLE_REQUESTS[0];
    setClientRequest(sample.prompt);
    setProjectHint(sample.projectHint || '');
    setError(null);
    setAnalysis(null);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(`Loaded "${sample.label}" — hit Analyze Request to run it.`, 'info');
  };

  const handleRunAnalysis = async ({ clientRequest: reqText, projectHint: hint }) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const response = await analyzeClientRequest({
        clientRequest: reqText,
        projectHint: hint,
      });

      const nextAnalysis = {
        ...response.data,
        _meta: response.meta,
        draftId: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };

      setAnalysis(nextAnalysis);
      setBackendStatus('online');
      notify('Done! Every quoted phrase was double-checked word-for-word.', 'success');
      return true;
    } catch (err) {
      setError({
        message: err.message || 'Analysis failed. Please try again.',
        code: err.code,
        retryable: err.retryable !== false,
      });
      if (err.code === 'AI_CONFIG_MISSING') setBackendStatus('missing-key');
      if (err.code === 'NETWORK_ERROR') setBackendStatus('offline');
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewAnalysis = () => {
    setAnalysis(null);
    setClientRequest('');
    setProjectHint('');
    setError(null);
    clearActiveSession();
  };

  const handleUpdateBrief = (updatedBrief) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projectTitle: updatedBrief.projectTitle || prev.projectTitle,
        brief: updatedBrief,
      };
    });
  };

  const handleToggleQuestionResolved = (questionId) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const updatedQuestions = (prev.clarificationQuestions || []).map((q) =>
        q.id === questionId ? { ...q, resolved: !q.resolved } : q
      );
      return {
        ...prev,
        clarificationQuestions: updatedQuestions,
        brief: {
          ...prev.brief,
          prioritizedQuestions: updatedQuestions.map((q) => ({
            id: q.id,
            question: q.question,
            priority: q.priority,
            score: q.score,
            whyItMatters: q.whyItMatters,
            resolved: Boolean(q.resolved),
          })),
        },
      };
    });
  };

  const handleSaveDraft = () => {
    if (!analysis) return;
    const saved = saveDraft(analysis, analysis._meta || {});
    if (saved) {
      setAnalysis(saved.analysis);
      setDrafts(loadSavedDrafts());
      notify(`Draft "${saved.title}" saved to LocalStorage.`, 'success');
    } else {
      notify('Could not save draft — browser LocalStorage may be full or restricted.', 'error');
    }
  };

  const handleLoadDraft = (draft) => {
    if (!draft?.analysis) return;
    setAnalysis(draft.analysis);
    setClientRequest(draft.analysis.originalRequest || '');
    setProjectHint('');
    setError(null);
    setDraftsOpen(false);
    setView('workspace');
    notify(`Reopened draft "${draft.title}".`, 'success');
  };

  const handleDeleteDraft = (draftId) => {
    const updated = deleteDraft(draftId);
    setDrafts(updated);
    notify('Draft removed.', 'info');
  };

  return (
    <>
      {view === 'landing' ? (
        <LandingPage
          onOpenWorkspace={handleOpenWorkspace}
          onTrySample={handleTrySample}
          onOpenDrafts={() => setDraftsOpen(true)}
          draftCount={drafts.length}
        />
      ) : (
        <Workspace
          analysis={analysis}
          clientRequest={clientRequest}
          setClientRequest={setClientRequest}
          projectHint={projectHint}
          setProjectHint={setProjectHint}
          isAnalyzing={isAnalyzing}
          error={error}
          onClearError={() => setError(null)}
          onRunAnalysis={handleRunAnalysis}
          onNewAnalysis={handleNewAnalysis}
          onUpdateBrief={handleUpdateBrief}
          onToggleQuestionResolved={handleToggleQuestionResolved}
          onSaveDraft={handleSaveDraft}
          onOpenDrafts={() => setDraftsOpen(true)}
          draftCount={drafts.length}
          onBackHome={() => {
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenTour={() => setTourOpen(true)}
          backendStatus={backendStatus}
          onNotify={notify}
        />
      )}

      <DraftsDrawer
        open={draftsOpen}
        onClose={() => setDraftsOpen(false)}
        drafts={drafts}
        onLoadDraft={handleLoadDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      <JudgeTourModal
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onLoadSample={handleTrySample}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-elevated animate-slide-up ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : toast.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-brand-200 bg-white text-navy-900'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-brand-600" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
