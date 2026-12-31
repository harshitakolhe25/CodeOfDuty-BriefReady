const VALID_CLASSIFICATIONS = new Set(['confirmed', 'unclear', 'missing']);
const VALID_EVIDENCE_TYPES = new Set(['direct_evidence', 'ai_inference', 'missing_evidence']);
const VALID_CATEGORIES = new Set([
  'functional',
  'non_functional',
  'constraint',
  'business_goal',
  'timeline',
  'scope',
  'integration',
  'security',
  'design',
  'contradiction',
  'other',
]);

/**
 * Attempts to locate a quote verbatim inside the original client request.
 * Returns exact match boundaries [startIndex, endIndex] and the original-cased phrase,
 * or null if not found. Never invents or fuzzy-fabricates a phrase.
 */
function findExactPhrase(clientRequest, candidate) {
  if (typeof candidate !== 'string') return null;
  const cleaned = candidate.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  if (!cleaned || cleaned.length < 2) return null;

  // 1. Exact case-sensitive match
  let idx = clientRequest.indexOf(cleaned);
  if (idx !== -1) {
    return {
      phrase: clientRequest.slice(idx, idx + cleaned.length),
      startIndex: idx,
      endIndex: idx + cleaned.length,
      matchType: 'exact',
    };
  }

  // 2. Case-insensitive match (preserves exact original characters from clientRequest)
  idx = clientRequest.toLowerCase().indexOf(cleaned.toLowerCase());
  if (idx !== -1) {
    return {
      phrase: clientRequest.slice(idx, idx + cleaned.length),
      startIndex: idx,
      endIndex: idx + cleaned.length,
      matchType: 'case_normalized',
    };
  }

  // 3. Collapsed whitespace match (handles accidental line-break/double-space differences)
  const escapedTokens = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escapedTokens.length > 0) {
    const regex = new RegExp(escapedTokens.join('\\s+'), 'i');
    const match = regex.exec(clientRequest);
    if (match && match[0]) {
      return {
        phrase: match[0],
        startIndex: match.index,
        endIndex: match.index + match[0].length,
        matchType: 'whitespace_normalized',
      };
    }
  }

  return null;
}

/**
 * Deterministically assigns strictly sequential IDs (REQ-01, REQ-02, REQ-03...)
 * and audits every requirement's verbatim quote against the client request.
 * Also returns `idMap` so every downstream reference stays 100% consistent.
 */
export function verifyTraceabilityWithMap(clientRequest, rawRequirements = []) {
  const idMap = new Map();

  const requirements = rawRequirements
    .filter((raw) => raw && typeof raw === 'object')
    .map((raw, index) => {
      const originalId =
        typeof raw?.id === 'string' && raw.id.trim()
          ? raw.id.trim().toUpperCase()
          : `RAW-${index + 1}`;
      const id = `REQ-${String(index + 1).padStart(2, '0')}`;
      if (!idMap.has(originalId)) {
        idMap.set(originalId, id);
      }
      idMap.set(id, id);

      const classification = VALID_CLASSIFICATIONS.has(raw?.classification)
        ? raw.classification
        : 'unclear';
      const category = VALID_CATEGORIES.has(raw?.category) ? raw.category : 'other';
      let evidenceType = VALID_EVIDENCE_TYPES.has(raw?.evidenceType)
        ? raw.evidenceType
        : classification === 'missing'
        ? 'missing_evidence'
        : 'ai_inference';

      const title = String(raw?.title || `Requirement ${index + 1}`).trim();
      const description = String(raw?.description || '').trim();
      const interpretation = String(raw?.interpretation || '').trim();
      const ambiguityReason =
        classification === 'confirmed'
          ? null
          : String(
              raw?.ambiguityReason ||
                interpretation ||
                (classification === 'missing'
                  ? 'Not supplied in the original client request.'
                  : 'Requires further clarification from the client.')
            ).trim();

      let needsHumanReview = Boolean(raw?.needsHumanReview);
      let humanReviewReason = raw?.humanReviewReason
        ? String(raw.humanReviewReason).trim()
        : null;
      let sourcePhrase = null;
      let startIndex = null;
      let endIndex = null;
      let verifiedInSource = false;
      let evidenceWarning = null;
      let noEvidenceText = null;

      if (classification === 'missing') {
        // Strictly enforce: missing requirements must never display an invented phrase.
        sourcePhrase = null;
        evidenceType = 'missing_evidence';
        verifiedInSource = false;
        noEvidenceText = 'No supporting evidence found.';
        // Missing decisions always require human/client review.
        needsHumanReview = true;
        if (!humanReviewReason) {
          humanReviewReason = 'Missing decision not supplied by the client; requires confirmation before build.';
        }
      } else {
        const match = findExactPhrase(clientRequest, raw?.sourcePhrase);
        if (match) {
          sourcePhrase = match.phrase;
          startIndex = match.startIndex;
          endIndex = match.endIndex;
          verifiedInSource = true;
        } else {
          // AI quote did not match verbatim — strip it honestly rather than inventing evidence.
          sourcePhrase = null;
          verifiedInSource = false;
          noEvidenceText = 'No supporting evidence found.';
          if (evidenceType === 'direct_evidence') {
            evidenceType = 'ai_inference';
          }
          evidenceWarning = raw?.sourcePhrase
            ? 'The quoted phrase could not be verified verbatim in the original client request and was removed to prevent fabricated evidence.'
            : 'No exact phrase in the client request directly supports this statement; treated as AI inference.';
          needsHumanReview = true;
          if (!humanReviewReason) {
            humanReviewReason = 'Evidence phrase could not be verified verbatim against the source request.';
          }
        }
      }

      if (classification === 'unclear') {
        needsHumanReview = true;
        if (!humanReviewReason) {
          humanReviewReason = 'Ambiguous or subjective phrasing requires client clarification.';
        }
      }

      // Confirmed direct facts do NOT get unnecessarily flagged unless AI flagged a real contradiction
      if (classification === 'confirmed' && verifiedInSource && evidenceType === 'direct_evidence' && !evidenceWarning) {
        if (needsHumanReview && !humanReviewReason) {
          needsHumanReview = false;
        }
      }

      return {
        id,
        title,
        description,
        category,
        classification,
        evidenceType,
        sourcePhrase,
        startIndex,
        endIndex,
        verifiedInSource,
        evidenceWarning,
        noEvidenceText,
        interpretation,
        ambiguityReason,
        needsHumanReview,
        humanReviewReason: needsHumanReview ? humanReviewReason : null,
      };
    });

  return { requirements, idMap };
}

/**
 * Backwards-compatible helper returning only the verified sequential requirements array.
 */
export function verifyTraceability(clientRequest, rawRequirements = []) {
  return verifyTraceabilityWithMap(clientRequest, rawRequirements).requirements;
}

/**
 * Maps an array of raw AI requirement IDs to verified sequential REQ-xx IDs,
 * dropping duplicates and unknown references.
 */
export function remapRequirementIdList(rawIds = [], idMap = new Map(), validSet = null) {
  if (!Array.isArray(rawIds)) return [];
  const seen = new Set();
  const result = [];
  for (const item of rawIds) {
    const key = String(item || '').trim().toUpperCase();
    if (!key) continue;
    const mapped = idMap.get(key) || (validSet && validSet.has(key) ? key : null);
    if (!mapped) continue;
    if (validSet && !validSet.has(mapped)) continue;
    if (!seen.has(mapped)) {
      seen.add(mapped);
      result.push(mapped);
    }
  }
  return result;
}

/**
 * Builds highlight spans from verified requirements so the left-hand evidence
 * viewer can render the exact original client request cleanly.
 */
export function buildEvidenceSpans(clientRequest, requirements) {
  const candidates = requirements
    .filter(
      (r) =>
        r.verifiedInSource &&
        Number.isInteger(r.startIndex) &&
        Number.isInteger(r.endIndex) &&
        r.endIndex > r.startIndex
    )
    .sort(
      (a, b) =>
        a.startIndex - b.startIndex ||
        a.endIndex - a.startIndex - (b.endIndex - b.startIndex)
    );

  return candidates.map((r) => ({
    reqId: r.id,
    startIndex: r.startIndex,
    endIndex: r.endIndex,
    classification: r.classification,
    phrase: clientRequest.slice(r.startIndex, r.endIndex),
  }));
}
