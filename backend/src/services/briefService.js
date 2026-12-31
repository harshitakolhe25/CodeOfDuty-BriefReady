/**
 * Rules guarding against labeling unstated implementation details or
 * inferred acceptance criteria as client-confirmed / client-supplied.
 */
const UNSTATED_TECHNICAL_GUARDS = [
  { pattern: /\bpci[\s-]?dss\b/i, check: /\bpci[\s-]?dss\b|\bpci\b/i, label: 'PCI-DSS compliance' },
  { pattern: /\bhttps\b/i, check: /\bhttps\b|\bssl\b|\btls\b/i, label: 'HTTPS/TLS' },
  { pattern: /\brbac\b|\brole[\s-]based access\b|\brole[\s-]based permission/i, check: /\brbac\b|\brole[\s-]based\b|\buser role|\bpermission level/i, label: 'role-based access control' },
  { pattern: /\b2fa\b|\bmfa\b|\btwo[\s-]factor\b|\bmulti[\s-]factor\b/i, check: /\b2fa\b|\bmfa\b|\btwo[\s-]factor\b|\bmulti[\s-]factor\b/i, label: 'multi-factor authentication' },
  { pattern: /\brazorpay\b|\bcashfree\b|\bpayu\b|\bstripe\b|\bpaypal\b/i, check: /\brazorpay\b|\bcashfree\b|\bpayu\b|\bstripe\b|\bpaypal\b/i, label: 'specific payment provider' },
  { pattern: /\bshiprocket\b|\bdelhivery\b|\bbluedart\b|\bfedex\b|\bdhl\b/i, check: /\bshiprocket\b|\bdelhivery\b|\bbluedart\b|\bfedex\b|\bdhl\b/i, label: 'specific courier partner' },
  { pattern: /\bhipaa\b|\bgdpr\b|\bsoc[\s-]?2\b|\biso[\s-]?27001\b/i, check: /\bhipaa\b|\bgdpr\b|\bsoc[\s-]?2\b|\biso[\s-]?27001\b/i, label: 'compliance standard' },
  { pattern: /\bwcag\b/i, check: /\bwcag\b|\baccessibility standard/i, label: 'WCAG accessibility' },
  { pattern: /\b99\.\d+%\b|\bsla\b/i, check: /\b99\.\d+%\b|\bsla\b|\buptime guarantee/i, label: 'SLA uptime target' },
  { pattern: /\bencrypted\b|\bencryption\b|\baes[\s-]?256\b|\btokenization\b/i, check: /\bencrypt|\baes\b|\btokeniz/i, label: 'encryption/tokenization specification' },
  { pattern: /\bautomated (email|sms|notification)/i, check: /\bautomated\b|\bauto[\s-]send|\bemail notification|\bsms notification/i, label: 'automated notifications' },
  { pattern: /\bshopping cart\b|\badd(ing)? (products|items) to (the )?cart\b/i, check: /\bcart\b/i, label: 'shopping cart behavior' },
  { pattern: /\bsub[\s-]?\d+\s?(ms|s|sec|second)|\bunder \d+\s?(ms|s|sec|second)/i, check: /\b\d+\s?(ms|second|sec)\b/i, label: 'specific latency threshold' },
  { pattern: /\boauth\b|\bjwt\b|\bsso\b/i, check: /\boauth\b|\bjwt\b|\bsso\b/i, label: 'auth protocol' },
];

/**
 * Checks whether an item tagged client-confirmed/client-supplied contains
 * unstated technical details, providers, or measurable commitments absent
 * from the original client request. If so, downgrades it honestly to ai_proposed.
 */
function auditSourceProvenance(text, claimedSource, originalRequest, fallbackProposed = 'ai_proposed') {
  const isClientClaim =
    claimedSource === 'client_confirmed' || claimedSource === 'client_supplied';
  if (!isClientClaim || !originalRequest) {
    return { source: claimedSource, downgraded: false, downgradeReason: null };
  }

  for (const guard of UNSTATED_TECHNICAL_GUARDS) {
    if (guard.pattern.test(text) && !guard.check.test(originalRequest)) {
      return {
        source: fallbackProposed,
        downgraded: true,
        downgradeReason: `Reclassified to AI-Proposed: "${guard.label}" was not explicitly stated in the original client request.`,
      };
    }
  }

  return { source: claimedSource, downgraded: false, downgradeReason: null };
}

/**
 * Builds the deterministic BRIEFREADY DECISION MAP with full formula breakdown
 * and a deduplicated Human Review list whose length strictly matches the count.
 */
export function buildDecisionMap({
  requirements,
  dependencies,
  clarificationQuestions,
  contradictions,
  totalAffectedComponents,
}) {
  const confirmed = requirements.filter((r) => r.classification === 'confirmed');
  const unclear = requirements.filter((r) => r.classification === 'unclear');
  const missing = requirements.filter((r) => r.classification === 'missing');
  const verifiedEvidence = requirements.filter((r) => r.verifiedInSource);
  const unverifiedQuoteCount = requirements.filter((r) => r.evidenceWarning).length;

  // Deduplicated Human Review list — count strictly equals list length.
  const seenReviewIds = new Set();
  const humanReviewItems = [];
  for (const req of requirements) {
    if (!req.needsHumanReview) continue;
    if (seenReviewIds.has(req.id)) continue;
    seenReviewIds.add(req.id);
    humanReviewItems.push({
      id: req.id,
      title: req.title,
      classification: req.classification,
      category: req.category,
      reason:
        req.humanReviewReason ||
        req.ambiguityReason ||
        'Requires human review and client sign-off.',
    });
  }

  const criticalClarifications = clarificationQuestions.filter((q) => q.priority === 'Critical');
  const highClarifications = clarificationQuestions.filter((q) => q.priority === 'High');
  const blockingDependencies = dependencies.filter((d) => d.blocksProgress);

  // Transparent deterministic Readiness Index (completeness indicator, NOT AI probability)
  const totalReqs = Math.max(requirements.length, 1);
  const confirmedRatio = confirmed.length / totalReqs;
  const unclearRatio = unclear.length / totalReqs;
  const nonMissingCount = confirmed.length + unclear.length;
  const evidenceRatio = nonMissingCount > 0 ? verifiedEvidence.length / nonMissingCount : 0;

  const confirmedPoints = Math.round(confirmedRatio * 70);
  const unclearPoints = Math.round(unclearRatio * 20);
  const evidencePoints = Math.round(evidenceRatio * 20);
  const rawBlockerPenalty = blockingDependencies.length * 6;
  const rawContradictionPenalty = contradictions.length * 5;
  const totalPenalty = Math.min(25, rawBlockerPenalty + rawContradictionPenalty);

  const rawScore = confirmedPoints + unclearPoints + evidencePoints - totalPenalty;
  const readinessIndex = Math.max(5, Math.min(98, rawScore));

  let readinessLabel = 'Needs Discovery';
  if (readinessIndex >= 75 && blockingDependencies.length === 0) {
    readinessLabel = 'Build-Ready';
  } else if (readinessIndex >= 50) {
    readinessLabel = 'Partially Defined';
  } else if (readinessIndex >= 30) {
    readinessLabel = 'High Ambiguity';
  } else {
    readinessLabel = 'Early Concept — Blocked';
  }

  return {
    counts: {
      totalRequirements: requirements.length,
      confirmedCount: confirmed.length,
      unclearCount: unclear.length,
      missingCount: missing.length,
      criticalClarificationCount: criticalClarifications.length,
      highClarificationCount: highClarifications.length,
      blockingDecisionCount: blockingDependencies.length,
      humanReviewCount: humanReviewItems.length,
      contradictionCount: contradictions.length,
      verifiedEvidenceCount: verifiedEvidence.length,
      unverifiedQuoteCount,
      totalAffectedComponents,
    },
    readiness: {
      index: readinessIndex,
      label: readinessLabel,
      breakdown: {
        confirmedPoints,
        confirmedMax: 70,
        unclearPoints,
        unclearMax: 20,
        evidencePoints,
        evidenceMax: 20,
        blockerPenalty: rawBlockerPenalty,
        contradictionPenalty: rawContradictionPenalty,
        totalPenalty,
        penaltyCap: 25,
        rawScore,
        finalScore: readinessIndex,
      },
      formulaDescription:
        'Measures specification completeness (NOT project success probability or AI confidence). Score = Confirmed share (max 70) + Partially stated share (max 20) + Verbatim quote coverage (max 20) − Blocking decisions (6 pts each) & contradictions (5 pts each), capped at −25 penalty.',
    },
    humanReviewItems,
    humanReviewDefinition:
      'Every unique requirement that is Unclear, Missing, inferred without verbatim proof, or flagged for subjective wording / conflict check. Each REQ-xx is counted at most once.',
    lanes: {
      confirmed: confirmed.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        verifiedInSource: r.verifiedInSource,
      })),
      unclear: unclear.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        ambiguityReason: r.ambiguityReason,
        blocksProgress: dependencies.some(
          (d) => d.sourceDecisionId === r.id && d.blocksProgress
        ),
      })),
      missing: missing.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        ambiguityReason: r.ambiguityReason,
        blocksProgress: dependencies.some(
          (d) => d.sourceDecisionId === r.id && d.blocksProgress
        ),
      })),
      blockingChains: blockingDependencies.map((d) => ({
        id: d.id,
        sourceDecisionId: d.sourceDecisionId,
        decisionTitle: d.decisionTitle,
        decisionStatus: d.decisionStatus,
        impactLevel: d.impactLevel,
        affectedCount: d.dependentComponents.length,
        affectedPreview: d.dependentComponents.slice(0, 4).map((c) => c.component),
        clarifyFirst: d.clarifyFirst,
      })),
    },
  };
}

export function buildStructuredBrief({
  rawAI,
  requirements,
  dependencies,
  clarificationQuestions,
  contradictions,
  originalRequest = '',
  idMap = new Map(),
}) {
  const b = rawAI?.brief || {};
  const validReqIds = new Set(requirements.map((r) => r.id));

  const normalizeTaggedList = (items, allowedSources, fallbackSource) => {
    if (!Array.isArray(items)) return [];
    return items
      .filter((item) => item && typeof item.text === 'string' && item.text.trim())
      .map((item, idx) => {
        const text = item.text.trim();
        const rawSource = allowedSources.includes(item.source) ? item.source : fallbackSource;
        const audited = auditSourceProvenance(text, rawSource, originalRequest, 'ai_proposed');

        let reqId = null;
        if (item.reqId) {
          const upper = String(item.reqId).trim().toUpperCase();
          const mapped = idMap.get(upper) || upper;
          if (validReqIds.has(mapped)) {
            reqId = mapped;
          }
        }

        // Extra consistency guard: if linked to a missing/unclear REQ-xx, never mark client_confirmed
        let finalSource = audited.source;
        if (reqId && finalSource === 'client_confirmed') {
          const linked = requirements.find((r) => r.id === reqId);
          if (linked && linked.classification === 'missing') {
            finalSource = 'ai_proposed';
          } else if (linked && linked.classification === 'unclear') {
            finalSource = 'needs_clarification';
          }
        }

        return {
          id: `ITEM-${idx + 1}`,
          text,
          source: finalSource,
          reqId,
          ...(audited.downgraded ? { provenanceNote: audited.downgradeReason } : {}),
        };
      });
  };

  return {
    projectTitle: String(rawAI?.projectTitle || 'Untitled Project Brief').trim(),
    domain: String(rawAI?.domain || 'General Software').trim(),
    overview: String(b.overview || rawAI?.executiveSummary || '').trim(),
    businessObjective: String(b.businessObjective || '').trim(),
    businessObjectiveSource:
      b.businessObjectiveSource === 'client_confirmed' ? 'client_confirmed' : 'ai_inferred',
    confirmedRequirements: requirements
      .filter((r) => r.classification === 'confirmed')
      .map((r) => ({
        id: r.id,
        title: r.title,
        text: r.description,
        sourcePhrase: r.sourcePhrase,
        verifiedInSource: r.verifiedInSource,
      })),
    functionalRequirements: normalizeTaggedList(
      b.functionalRequirements,
      ['client_confirmed', 'ai_proposed', 'needs_clarification'],
      'ai_proposed'
    ),
    nonFunctionalRequirements: normalizeTaggedList(
      b.nonFunctionalRequirements,
      ['client_confirmed', 'ai_proposed', 'needs_clarification'],
      'ai_proposed'
    ),
    constraints: Array.isArray(b.constraints)
      ? b.constraints.map((c) => String(c || '').trim()).filter(Boolean)
      : [],
    statedTimeline: b.statedTimeline ? String(b.statedTimeline).trim() : null,
    timelineAssessment: String(
      b.timelineAssessment ||
        'No explicit timeline was confirmed. Establish delivery milestones after resolving critical decisions.'
    ).trim(),
    unresolvedDecisions: requirements
      .filter((r) => r.classification !== 'confirmed')
      .map((r) => ({
        id: r.id,
        title: r.title,
        status: r.classification,
        reason: r.ambiguityReason || r.interpretation,
      })),
    dependencySummary: dependencies.map((d) => ({
      id: d.id,
      sourceDecisionId: d.sourceDecisionId,
      decisionTitle: d.decisionTitle,
      impactLevel: d.impactLevel,
      blocksProgress: d.blocksProgress,
      affectedComponents: d.dependentComponents.map((c) => c.component),
      clarifyFirst: d.clarifyFirst,
    })),
    risks: Array.isArray(b.risks)
      ? b.risks
          .filter((r) => r && (r.title || r.description))
          .map((r, idx) => ({
            id: `RISK-${idx + 1}`,
            title: String(r.title || `Risk ${idx + 1}`).trim(),
            description: String(r.description || '').trim(),
            severity: ['high', 'medium', 'low'].includes(r.severity) ? r.severity : 'medium',
            mitigation: String(r.mitigation || '').trim(),
          }))
      : [],
    contradictions: contradictions.map((c, idx) => ({
      id: `CON-${idx + 1}`,
      ...c,
    })),
    deliverables: normalizeTaggedList(
      b.deliverables,
      ['client_confirmed', 'ai_proposed'],
      'ai_proposed'
    ),
    prioritizedQuestions: clarificationQuestions.map((q) => ({
      id: q.id,
      question: q.question,
      priority: q.priority,
      score: q.score,
      whyItMatters: q.whyItMatters,
      resolved: Boolean(q.resolved),
    })),
    acceptanceCriteria: normalizeTaggedList(
      b.acceptanceCriteria,
      ['client_supplied', 'ai_proposed'],
      'ai_proposed'
    ),
  };
}
