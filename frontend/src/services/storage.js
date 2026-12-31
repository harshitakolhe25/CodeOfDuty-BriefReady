const DRAFTS_KEY = 'briefready_saved_drafts_v1';
const ACTIVE_SESSION_KEY = 'briefready_active_session_v1';
const TOUR_SEEN_KEY = 'briefready_tour_dismissed_v1';
const MAX_DRAFTS = 25;

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadSavedDrafts() {
  const list = safeRead(DRAFTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveDraft(analysis, meta = {}) {
  if (!analysis || typeof analysis !== 'object') return null;

  const existing = loadSavedDrafts();
  const id = analysis.draftId || `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();

  const record = {
    draftId: id,
    title: analysis.brief?.projectTitle || analysis.projectTitle || 'Untitled Project Brief',
    domain: analysis.domain || analysis.brief?.domain || 'General Software',
    savedAt: now,
    readinessIndex: analysis.decisionMap?.readiness?.index ?? null,
    confirmedCount: analysis.decisionMap?.counts?.confirmedCount ?? 0,
    unclearCount: analysis.decisionMap?.counts?.unclearCount ?? 0,
    missingCount: analysis.decisionMap?.counts?.missingCount ?? 0,
    unresolvedQuestions: (analysis.clarificationQuestions || []).filter((q) => !q.resolved).length,
    meta: {
      model: meta.model || analysis._meta?.model || null,
      generatedAt: meta.generatedAt || analysis._meta?.generatedAt || now,
    },
    analysis: {
      ...analysis,
      draftId: id,
      _savedAt: now,
    },
  };

  const withoutCurrent = existing.filter((item) => item.draftId !== id);
  const updated = [record, ...withoutCurrent].slice(0, MAX_DRAFTS);
  const ok = safeWrite(DRAFTS_KEY, updated);
  return ok ? record : null;
}

export function deleteDraft(draftId) {
  const existing = loadSavedDrafts();
  const updated = existing.filter((item) => item.draftId !== draftId);
  safeWrite(DRAFTS_KEY, updated);
  return updated;
}

export function loadActiveSession() {
  const data = safeRead(ACTIVE_SESSION_KEY, null);
  if (!data || typeof data !== 'object') return null;
  return data;
}

export function saveActiveSession(session) {
  return safeWrite(ACTIVE_SESSION_KEY, {
    ...session,
    updatedAt: new Date().toISOString(),
  });
}

export function clearActiveSession() {
  try {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function hasSeenTour() {
  return Boolean(safeRead(TOUR_SEEN_KEY, false));
}

export function markTourSeen() {
  safeWrite(TOUR_SEEN_KEY, true);
}
