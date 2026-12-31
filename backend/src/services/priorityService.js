export const PRIORITY_WEIGHTS = Object.freeze({
  scopeImpact: 0.3,
  technicalDependencies: 0.3,
  implementationImportance: 0.2,
  assumptionRisk: 0.2,
});

const clampRating = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return 3;
  return Math.max(1, Math.min(5, Math.round(num)));
};

export const getPriorityTier = (score) => {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
};

/**
 * Computes transparent, deterministic priority scores for every clarification
 * question using the documented 4-factor weighted rubric.
 * Never trusts an arbitrary LLM-generated score.
 */
export function prioritizeClarifications(rawQuestions = [], verifiedRequirements = [], dependencies = []) {
  const reqById = new Map(verifiedRequirements.map((r) => [r.id, r]));
  const depByReqId = new Map();
  for (const dep of dependencies) {
    if (dep.sourceDecisionId) {
      depByReqId.set(dep.sourceDecisionId, dep);
    }
  }

  const seenIds = new Set();

  const scored = rawQuestions
    .filter((q) => q && typeof q === 'object' && typeof q.question === 'string' && q.question.trim())
    .map((raw, idx) => {
      let id =
        typeof raw.id === 'string' && raw.id.trim()
          ? raw.id.trim().toUpperCase()
          : `Q-${String(idx + 1).padStart(2, '0')}`;
      if (seenIds.has(id)) {
        id = `Q-${String(idx + 1).padStart(2, '0')}`;
      }
      seenIds.add(id);

      const relatedRequirementIds = Array.isArray(raw.relatedRequirementIds)
        ? raw.relatedRequirementIds
            .map((rid) => String(rid || '').trim().toUpperCase())
            .filter((rid) => reqById.has(rid))
        : [];

      // Cross-check technical dependency rating against actual mapped dependent components
      let linkedComponentCount = 0;
      for (const rid of relatedRequirementIds) {
        const dep = depByReqId.get(rid);
        if (dep) {
          linkedComponentCount = Math.max(linkedComponentCount, dep.dependentComponents.length);
        }
      }

      const f = raw.factors || {};
      const scopeImpactRating = clampRating(f.scopeImpact?.rating);
      const rawTechRating = clampRating(f.technicalDependencies?.rating);
      // If our dependency graph confirms 4+ affected components, ensure minimum reflects reality
      const techRating =
        linkedComponentCount >= 5
          ? Math.max(rawTechRating, 5)
          : linkedComponentCount >= 4
          ? Math.max(rawTechRating, 4)
          : rawTechRating;
      const implementationRating = clampRating(f.implementationImportance?.rating);
      const assumptionRiskRating = clampRating(f.assumptionRisk?.rating);

      const weightedSum =
        scopeImpactRating * PRIORITY_WEIGHTS.scopeImpact +
        techRating * PRIORITY_WEIGHTS.technicalDependencies +
        implementationRating * PRIORITY_WEIGHTS.implementationImportance +
        assumptionRiskRating * PRIORITY_WEIGHTS.assumptionRisk;

      const score = Math.round((weightedSum / 5) * 100);
      const priority = getPriorityTier(score);

      const formulaExplanation = `((${scopeImpactRating}×0.30) + (${techRating}×0.30) + (${implementationRating}×0.20) + (${assumptionRiskRating}×0.20)) / 5 × 100 = ${score}`;

      return {
        id,
        question: raw.question.trim(),
        relatedRequirementIds,
        relatedDecisionTitle: String(
          raw.relatedDecisionTitle ||
            (relatedRequirementIds[0] ? reqById.get(relatedRequirementIds[0])?.title : '') ||
            'Project Requirement'
        ).trim(),
        whyItMatters: String(raw.whyItMatters || '').trim(),
        consequenceIfUnanswered: String(raw.consequenceIfUnanswered || '').trim(),
        suggestedOptions: Array.isArray(raw.suggestedOptions)
          ? raw.suggestedOptions.map((opt) => String(opt || '').trim()).filter(Boolean).slice(0, 5)
          : [],
        factors: {
          scopeImpact: {
            label: 'Scope Impact',
            weight: PRIORITY_WEIGHTS.scopeImpact,
            rating: scopeImpactRating,
            reason: String(f.scopeImpact?.reason || 'Evaluates how broadly this decision alters project deliverables.').trim(),
          },
          technicalDependencies: {
            label: 'Technical Dependencies',
            weight: PRIORITY_WEIGHTS.technicalDependencies,
            rating: techRating,
            reason:
              linkedComponentCount > 0 && techRating > rawTechRating
                ? `${String(f.technicalDependencies?.reason || '').trim()} (Adjusted upward: linked to ${linkedComponentCount} mapped components.)`.trim()
                : String(f.technicalDependencies?.reason || 'Evaluates how many downstream modules depend on this choice.').trim(),
          },
          implementationImportance: {
            label: 'Implementation Importance',
            weight: PRIORITY_WEIGHTS.implementationImportance,
            rating: implementationRating,
            reason: String(
              f.implementationImportance?.reason || 'Evaluates how early this decision is needed during build.'
            ).trim(),
          },
          assumptionRisk: {
            label: 'Assumption Risk',
            weight: PRIORITY_WEIGHTS.assumptionRisk,
            rating: assumptionRiskRating,
            reason: String(
              f.assumptionRisk?.reason || 'Evaluates rework, cost, or security risk if assumed incorrectly.'
            ).trim(),
          },
        },
        score,
        priority,
        formulaExplanation,
        linkedComponentCount,
        resolved: false,
      };
    });

  // Sort descending by score, then assign strictly sequential IDs (Q-01 = highest priority)
  return scored
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .map((q, idx) => ({
      ...q,
      id: `Q-${String(idx + 1).padStart(2, '0')}`,
    }));
}
