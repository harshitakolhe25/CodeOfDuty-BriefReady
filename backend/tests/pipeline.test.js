import assert from 'node:assert/strict';
import { validateAnalyzePayload, validateAIAnalysisShape } from '../src/utils/validator.js';
import {
  verifyTraceability,
  verifyTraceabilityWithMap,
  remapRequirementIdList,
  buildEvidenceSpans,
} from '../src/services/traceabilityService.js';
import { buildDependencyIntelligence } from '../src/services/dependencyService.js';
import { prioritizeClarifications, getPriorityTier } from '../src/services/priorityService.js';
import { buildDecisionMap, buildStructuredBrief } from '../src/services/briefService.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`PASS  ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL  ${name}: ${err.message}`);
    failed += 1;
  }
}

// --- Input Validation Tests ---
test('Rejects empty clientRequest', () => {
  assert.throws(() => validateAnalyzePayload({ clientRequest: '   ' }), /enter a client request/i);
});

test('Rejects very short clientRequest (<15 chars)', () => {
  assert.throws(() => validateAnalyzePayload({ clientRequest: 'Build app' }), /too short/i);
});

test('Rejects symbol-only gibberish', () => {
  assert.throws(() => validateAnalyzePayload({ clientRequest: '!!! ??? --- *** ===' }), /readable text/i);
});

test('Rejects oversized clientRequest (>15000 chars)', () => {
  assert.throws(
    () => validateAnalyzePayload({ clientRequest: 'a'.repeat(15050) }),
    /maximum allowed length/i
  );
});

test('Rejects non-object body', () => {
  assert.throws(() => validateAnalyzePayload(null), /valid JSON object/i);
});

test('Accepts valid e-commerce sample request', () => {
  const res = validateAnalyzePayload({
    clientRequest:
      'Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks.',
  });
  assert.equal(res.mode, 'full_analysis');
  assert.ok(res.clientRequest.includes('clothing business'));
});

test('Accepts valid regenerate_section payload', () => {
  const res = validateAnalyzePayload({
    mode: 'regenerate_section',
    clientRequest: 'Build a clinic appointment portal for doctors and patients with reminders.',
    section: 'risks',
  });
  assert.equal(res.mode, 'regenerate_section');
  assert.equal(res.section, 'risks');
});

test('Rejects invalid regenerate_section name', () => {
  assert.throws(
    () =>
      validateAnalyzePayload({
        mode: 'regenerate_section',
        clientRequest: 'Build a clinic appointment portal for doctors and patients with reminders.',
        section: 'unknownSection',
      }),
    /Invalid section/i
  );
});

// --- AI Shape Validator ---
test('Rejects malformed AI shape missing requirements', () => {
  const out = validateAIAnalysisShape({ brief: {} });
  assert.equal(out.valid, false);
});

// --- Evidence Traceability Audit (Zero Fabricated Quotes) ---
const ecommerceText =
  'Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks.';

test('Verifies exact verbatim quotes with character offsets', () => {
  const reqs = verifyTraceability(ecommerceText, [
    {
      id: 'REQ-01',
      title: 'Clothing e-commerce site',
      description: 'Online storefront for clothing retail.',
      category: 'functional',
      classification: 'confirmed',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'e-commerce website for my clothing business',
      interpretation: 'Directly stated by client.',
      needsHumanReview: false,
    },
    {
      id: 'REQ-02',
      title: 'Modern aesthetic',
      description: 'Subjective visual style.',
      category: 'design',
      classification: 'unclear',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'MODERN', // case-insensitive test
      interpretation: 'Subjective adjective requires criteria.',
      needsHumanReview: false,
    },
  ]);

  assert.equal(reqs[0].verifiedInSource, true);
  assert.equal(ecommerceText.slice(reqs[0].startIndex, reqs[0].endIndex), reqs[0].sourcePhrase);
  assert.equal(reqs[1].verifiedInSource, true);
  assert.equal(reqs[1].sourcePhrase, 'modern'); // original casing preserved!
  assert.equal(reqs[1].needsHumanReview, true); // unclear auto-flagged for human review

  const spans = buildEvidenceSpans(ecommerceText, reqs);
  assert.equal(spans.length, 2);
});

test('Strips hallucinated quote and flags human review', () => {
  const reqs = verifyTraceability(ecommerceText, [
    {
      id: 'REQ-03',
      title: 'Stripe payments',
      description: 'Accept credit cards.',
      category: 'integration',
      classification: 'confirmed',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'integrate Stripe credit card checkout', // FABRICATED!
      interpretation: 'Hallucinated phrase test.',
      needsHumanReview: false,
    },
  ]);

  assert.equal(reqs[0].verifiedInSource, false);
  assert.equal(reqs[0].sourcePhrase, null);
  assert.equal(reqs[0].evidenceType, 'ai_inference');
  assert.equal(reqs[0].needsHumanReview, true);
  assert.ok(reqs[0].evidenceWarning);
  assert.equal(reqs[0].noEvidenceText, 'No supporting evidence found.');
});

test('Enforces null sourcePhrase for missing requirements', () => {
  const reqs = verifyTraceability(ecommerceText, [
    {
      id: 'REQ-04',
      title: 'Payment gateway',
      description: 'No payment provider selected.',
      category: 'integration',
      classification: 'missing',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'clothing business', // Should be stripped for missing!
      interpretation: 'Payment not discussed.',
      needsHumanReview: true,
    },
  ]);

  assert.equal(reqs[0].sourcePhrase, null);
  assert.equal(reqs[0].evidenceType, 'missing_evidence');
  assert.equal(reqs[0].verifiedInSource, false);
  assert.equal(reqs[0].noEvidenceText, 'No supporting evidence found.');
});

// --- Dependency Intelligence Tests ---
test('Builds dependency graph linking missing decision to downstream components', () => {
  const reqs = verifyTraceability(ecommerceText, [
    {
      id: 'REQ-01',
      title: 'Clothing storefront',
      description: 'Build online clothing site.',
      category: 'functional',
      classification: 'confirmed',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'e-commerce website for my clothing business',
      interpretation: 'Confirmed.',
    },
    {
      id: 'REQ-04',
      title: 'Payment gateway',
      description: 'Provider not specified.',
      category: 'integration',
      classification: 'missing',
      evidenceType: 'missing_evidence',
      sourcePhrase: null,
      interpretation: 'Not stated.',
    },
  ]);

  // With strictly sequential numbering, the second requirement is REQ-02
  const { dependencies, graph, totalAffectedComponents } = buildDependencyIntelligence(
    [
      {
        id: 'DEP-01',
        sourceDecisionId: 'REQ-02',
        decisionTitle: 'Payment Gateway Selection',
        decisionStatus: 'missing',
        blocksProgress: true,
        impactLevel: 'critical',
        clarifyFirst: 'Choose payment provider and supported regions.',
        rationale: 'Payment architecture depends on gateway API.',
        dependentComponents: [
          { component: 'Backend Payment Architecture', area: 'backend', whyAffected: 'Webhook/API design', potentialImpact: 'Rework if changed', severity: 'high', factBasis: 'potential_impact' },
          { component: 'Security & PCI Scope', area: 'security', whyAffected: 'Card tokenization rules', potentialImpact: 'Compliance delay', severity: 'high', factBasis: 'potential_impact' },
          { component: 'QA Testing Strategy', area: 'testing', whyAffected: 'Sandbox test cases', potentialImpact: 'Extra test cycles', severity: 'medium', factBasis: 'potential_impact' },
          { component: 'Development Estimate', area: 'timeline', whyAffected: 'Effort variance', potentialImpact: '2-week risk', severity: 'high', factBasis: 'potential_impact' },
        ],
      },
    ],
    reqs
  );

  assert.equal(dependencies.length, 1);
  assert.equal(totalAffectedComponents, 4);
  assert.equal(graph.decisionNodes.length, 1);
  assert.equal(graph.componentNodes.length, 4);
  assert.equal(graph.edges.length, 4);

  // --- Priority Scoring Formula Verification ---
  const questions = prioritizeClarifications(
    [
      {
        id: 'Q-01',
        question: 'Which payment gateway and currencies should be supported?',
        relatedRequirementIds: ['REQ-02'],
        whyItMatters: 'Defines backend checkout integration.',
        consequenceIfUnanswered: 'Checkout architecture is blocked.',
        suggestedOptions: ['Stripe', 'Razorpay', 'PayPal'],
        factors: {
          scopeImpact: { rating: 5, reason: 'Affects entire checkout.' },
          technicalDependencies: { rating: 2, reason: 'Initially low.' }, // should auto-adjust to 4 due to 4 mapped components!
          implementationImportance: { rating: 5, reason: 'Core launch flow.' },
          assumptionRisk: { rating: 5, reason: 'High rework and PCI cost.' },
        },
      },
      {
        id: 'Q-02',
        question: 'Do you have a preferred footer copyright text?',
        relatedRequirementIds: [],
        whyItMatters: 'Brand polish.',
        consequenceIfUnanswered: 'Minor text update later.',
        suggestedOptions: ['Brand name 2026'],
        factors: {
          scopeImpact: { rating: 1, reason: 'Tiny text.' },
          technicalDependencies: { rating: 1, reason: 'Isolated.' },
          implementationImportance: { rating: 1, reason: 'Final polish.' },
          assumptionRisk: { rating: 1, reason: 'Zero rework.' },
        },
      },
    ],
    reqs,
    dependencies
  );

  // Q-01 adjusted tech rating = 4 -> ((5*0.3)+(4*0.3)+(5*0.2)+(5*0.2))/5*100 = 4.7/5*100 = 94
  assert.equal(questions[0].id, 'Q-01');
  assert.equal(questions[0].factors.technicalDependencies.rating, 4);
  assert.equal(questions[0].score, 94);
  assert.equal(questions[0].priority, 'Critical');
  assert.equal(questions[1].score, 20);
  assert.equal(questions[1].priority, 'Low');
  assert.equal(getPriorityTier(80), 'Critical');
  assert.equal(getPriorityTier(60), 'High');
  assert.equal(getPriorityTier(40), 'Medium');
  assert.equal(getPriorityTier(39), 'Low');

  // --- Decision Map & Brief Builder ---
  const dm = buildDecisionMap({
    requirements: reqs,
    dependencies,
    clarificationQuestions: questions,
    contradictions: [],
    totalAffectedComponents,
  });
  assert.equal(dm.counts.confirmedCount, 1);
  assert.equal(dm.counts.missingCount, 1);
  assert.equal(dm.counts.criticalClarificationCount, 1);
  assert.equal(dm.counts.blockingDecisionCount, 1);
  assert.ok(dm.readiness.index >= 5 && dm.readiness.index <= 98);

  const brief = buildStructuredBrief({
    rawAI: { projectTitle: 'Clothing Store', domain: 'E-Commerce', brief: { overview: 'Test overview' } },
    requirements: reqs,
    dependencies,
    clarificationQuestions: questions,
    contradictions: [],
  });
  assert.equal(brief.projectTitle, 'Clothing Store');
  assert.equal(brief.confirmedRequirements.length, 1);
  assert.equal(brief.unresolvedDecisions.length, 1);
});

// --- Regression Tests for Northstar Outfitters PDF Findings ---
test('Renumbers skipped requirement IDs sequentially and remaps references', () => {
  const sample =
    'We want commonly used payment methods in India, though we are not sure which payment gateway would be best. We also want a secure admin dashboard that non-technical staff can use.';
  const { requirements, idMap } = verifyTraceabilityWithMap(sample, [
    {
      id: 'REQ-01',
      title: 'Indian payment methods',
      description: 'Support common payment methods in India.',
      category: 'functional',
      classification: 'confirmed',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'commonly used payment methods in India',
      interpretation: 'Directly stated.',
    },
    {
      id: 'REQ-05', // skipped ID!
      title: 'Payment gateway selection',
      description: 'Specific payment gateway not chosen.',
      category: 'integration',
      classification: 'missing',
      evidenceType: 'missing_evidence',
      sourcePhrase: null,
      interpretation: 'Undecided.',
    },
    {
      id: 'REQ-09', // skipped ID!
      title: 'Admin dashboard usability',
      description: 'Secure admin dashboard for non-technical staff.',
      category: 'functional',
      classification: 'confirmed',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'secure admin dashboard that non-technical staff can use',
      interpretation: 'Directly stated.',
    },
  ]);

  assert.deepEqual(requirements.map((r) => r.id), ['REQ-01', 'REQ-02', 'REQ-03']);
  assert.equal(idMap.get('REQ-05'), 'REQ-02');
  assert.equal(idMap.get('REQ-09'), 'REQ-03');
  const remapped = remapRequirementIdList(['REQ-05', 'REQ-99', 'REQ-05'], idMap, new Set(['REQ-01', 'REQ-02', 'REQ-03']));
  assert.deepEqual(remapped, ['REQ-02']);
});

test('Downgrades unstated PCI-DSS, RBAC, Razorpay, cart & automated notification claims to AI-Proposed', () => {
  const sample =
    'We want commonly used payment methods in India, though we are not sure which payment gateway would be best. We also want a secure admin dashboard that non-technical staff can use.';
  const { requirements, idMap } = verifyTraceabilityWithMap(sample, [
    {
      id: 'REQ-01',
      title: 'Indian payment methods',
      description: 'Support common Indian payment methods.',
      category: 'functional',
      classification: 'confirmed',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'commonly used payment methods in India',
      interpretation: 'Confirmed.',
    },
  ]);

  const brief = buildStructuredBrief({
    rawAI: {
      projectTitle: 'Northstar Outfitters',
      domain: 'E-Commerce',
      brief: {
        overview: 'Overview',
        functionalRequirements: [
          { text: 'Role-based access control (RBAC) for admin staff', source: 'client_confirmed' },
          { text: 'Integrate Razorpay for UPI and cards', source: 'client_confirmed' },
          { text: 'Support commonly used payment methods in India', source: 'client_confirmed', reqId: 'REQ-01' },
        ],
        nonFunctionalRequirements: [
          { text: 'Maintain full PCI-DSS compliance and HTTPS', source: 'client_confirmed' },
        ],
        acceptanceCriteria: [
          { text: 'Users can add products to the shopping cart', source: 'client_supplied' },
          { text: 'System sends automated email notifications on orders', source: 'client_supplied' },
          { text: 'Admin dashboard is usable by non-technical staff', source: 'client_supplied' },
        ],
      },
    },
    requirements,
    dependencies: [],
    clarificationQuestions: [],
    contradictions: [],
    originalRequest: sample,
    idMap,
  });

  assert.equal(brief.functionalRequirements[0].source, 'ai_proposed'); // RBAC downgraded
  assert.equal(brief.functionalRequirements[1].source, 'ai_proposed'); // Razorpay downgraded
  assert.equal(brief.functionalRequirements[2].source, 'client_confirmed'); // Truly stated!
  assert.equal(brief.nonFunctionalRequirements[0].source, 'ai_proposed'); // PCI-DSS downgraded
  assert.equal(brief.acceptanceCriteria[0].source, 'ai_proposed'); // cart downgraded
  assert.equal(brief.acceptanceCriteria[1].source, 'ai_proposed'); // automated email downgraded
  assert.equal(brief.acceptanceCriteria[2].source, 'client_supplied'); // genuinely stated!
});

test('Human review count strictly equals deduplicated humanReviewItems list and exposes readiness breakdown', () => {
  const sample = 'Need a clothing store with modern design and payment support.';
  const reqs = verifyTraceability(sample, [
    {
      id: 'REQ-01',
      title: 'Clothing store',
      description: 'Online store.',
      category: 'functional',
      classification: 'confirmed',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'clothing store',
      interpretation: 'Direct.',
      needsHumanReview: false,
    },
    {
      id: 'REQ-02',
      title: 'Modern design',
      description: 'Subjective style.',
      category: 'design',
      classification: 'unclear',
      evidenceType: 'direct_evidence',
      sourcePhrase: 'modern design',
      interpretation: 'Subjective.',
    },
    {
      id: 'REQ-03',
      title: 'Payment gateway',
      description: 'Not selected.',
      category: 'integration',
      classification: 'missing',
      evidenceType: 'missing_evidence',
      sourcePhrase: null,
      interpretation: 'Missing.',
    },
  ]);

  const dm = buildDecisionMap({
    requirements: reqs,
    dependencies: [],
    clarificationQuestions: [],
    contradictions: [],
    totalAffectedComponents: 0,
  });

  assert.equal(dm.counts.humanReviewCount, dm.humanReviewItems.length);
  assert.equal(dm.counts.humanReviewCount, 2); // REQ-02 unclear + REQ-03 missing
  assert.ok(dm.readiness.breakdown);
  assert.equal(dm.readiness.breakdown.finalScore, dm.readiness.index);
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
