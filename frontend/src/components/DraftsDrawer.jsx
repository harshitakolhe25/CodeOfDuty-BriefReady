import { X, FolderClock, Trash2, ArrowRight, FileText } from 'lucide-react';

export default function DraftsDrawer({ open, onClose, drafts, onLoadDraft, onDeleteDraft }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-navy-950/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <FolderClock className="h-5 w-5 text-brand-600" />
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Saved Drafts</h2>
              <p className="text-[11px] text-slate-500">Stored privately in Browser LocalStorage</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
            aria-label="Close drafts drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {drafts.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center">
              <FileText className="h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-navy-900">No saved drafts yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Run an analysis and click &ldquo;Save Draft&rdquo; to keep briefs accessible across browser refreshes.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {drafts.map((draft) => (
                <div
                  key={draft.draftId}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-brand-300 hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {draft.domain}
                      </span>
                      <h3 className="mt-1 truncate font-display text-sm font-bold text-navy-900">
                        {draft.title}
                      </h3>
                    </div>
                    {draft.readinessIndex !== null && (
                      <span className="shrink-0 rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-700">
                        {draft.readinessIndex}/100
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-medium">
                    <span className="text-emerald-700">{draft.confirmedCount} Confirmed</span>
                    <span className="text-amber-700">{draft.unclearCount} Unclear</span>
                    <span className="text-rose-700">{draft.missingCount} Missing</span>
                    <span className="text-slate-500">· {draft.unresolvedQuestions} open Qs</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                    <span className="text-[10px] text-slate-400">
                      Saved {new Date(draft.savedAt).toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.draftId)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${draft.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadDraft(draft)}
                        className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
                      >
                        Reopen <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
