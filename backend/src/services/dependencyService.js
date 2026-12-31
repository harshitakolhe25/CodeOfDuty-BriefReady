const VALID_AREAS = new Set([
  'architecture',
  'backend',
  'frontend',
  'security',
  'integrations',
  'data',
  'testing',
  'timeline',
  'design',
  'operations',
]);

const VALID_IMPACT_LEVELS = new Set(['critical', 'high', 'medium', 'low']);
const VALID_SEVERITIES = new Set(['high', 'medium', 'low']);

/**
 * Normalizes AI-generated dependencies against verified requirements and
 * constructs a clean node-edge graph structure for visual exploration.
 */
export function buildDependencyIntelligence(rawDependencies = [], verifiedRequirements = []) {
  const reqById = new Map(verifiedRequirements.map((r) => [r.id, r]));
  const unresolvedReqs = verifiedRequirements.filter((r) => r.classification !== 'confirmed');
  const seenIds = new Set();

  const filteredDeps = rawDependencies
    .filter((dep) => dep && typeof dep === 'object')
    .map((raw, idx) => {
      const candidateReqId = typeof raw.sourceDecisionId === 'string' ? raw.sourceDecisionId.trim().toUpperCase() : '';
      const matchedReq = reqById.get(candidateReqId) || unresolvedReqs[idx] || null;

      const decisionStatus = matchedReq
        ? matchedReq.classification === 'missing'
          ? 'missing'
          : 'unclear'
        : raw.decisionStatus === 'missing'
        ? 'missing'
        : 'unclear';

      const impactLevel = VALID_IMPACT_LEVELS.has(raw.impactLevel) ? raw.impactLevel : 'medium';

      const dependentComponents = Array.isArray(raw.dependentComponents)
        ? raw.dependentComponents
            .filter((comp) => comp && typeof comp === 'object' && comp.component)
            .map((comp) => ({
              component: String(comp.component).trim(),
              area: VALID_AREAS.has(comp.area) ? comp.area : 'architecture',
              whyAffected: String(comp.whyAffected || '').trim(),
              potentialImpact: String(comp.potentialImpact || '').trim(),
              severity: VALID_SEVERITIES.has(comp.severity) ? comp.severity : 'medium',
              factBasis: comp.factBasis === 'confirmed_fact' ? 'confirmed_fact' : 'potential_impact',
              estimateRisk: comp.estimateRisk ? String(comp.estimateRisk).trim() : 'Estimate may shift until clarified.',
            }))
        : [];

      return {
        sourceDecisionId: matchedReq ? matchedReq.id : candidateReqId || null,
        decisionTitle: String(raw.decisionTitle || matchedReq?.title || `Unresolved Decision ${idx + 1}`).trim(),
        decisionStatus,
        blocksProgress: Boolean(raw.blocksProgress) || impactLevel === 'critical',
        impactLevel,
        clarifyFirst: String(raw.clarifyFirst || 'Confirm scope and constraints before architecture design.').trim(),
        rationale: String(raw.rationale || '').trim(),
        factVsPotentialNote: String(
          raw.factVsPotentialNote ||
            'The unresolved decision comes from the client request; downstream component impacts are potential engineering consequences pending confirmation.'
        ).trim(),
        dependentComponents,
      };
    })
    .filter((dep) => dep.dependentComponents.length > 0);

  // Strictly sequential IDs after filtering (DEP-01, DEP-02, ...)
  const dependencies = filteredDeps.map((dep, idx) => ({
    id: `DEP-${String(idx + 1).padStart(2, '0')}`,
    ...dep,
  }));

  // Build unique graph nodes & directed edges for interactive visual rendering
  const componentMap = new Map();
  const edges = [];

  const decisionNodes = dependencies.map((dep) => ({
    id: dep.id,
    type: 'decision',
    label: dep.decisionTitle,
    status: dep.decisionStatus,
    impactLevel: dep.impactLevel,
    blocksProgress: dep.blocksProgress,
    sourceDecisionId: dep.sourceDecisionId,
    componentCount: dep.dependentComponents.length,
  }));

  for (const dep of dependencies) {
    for (const comp of dep.dependentComponents) {
      const compKey = comp.component.toLowerCase();
      if (!componentMap.has(compKey)) {
        componentMap.set(compKey, {
          id: `COMP-${componentMap.size + 1}`,
          type: 'component',
          label: comp.component,
          area: comp.area,
          severity: comp.severity,
          factBasis: comp.factBasis,
          dependencyCount: 0,
        });
      }
      const node = componentMap.get(compKey);
      node.dependencyCount += 1;
      if (comp.severity === 'high') node.severity = 'high';
      edges.push({
        from: dep.id,
        to: node.id,
        severity: comp.severity,
        factBasis: comp.factBasis,
        label: comp.whyAffected,
      });
    }
  }

  return {
    dependencies,
    graph: {
      decisionNodes,
      componentNodes: Array.from(componentMap.values()),
      edges,
    },
    totalAffectedComponents: componentMap.size,
  };
}
