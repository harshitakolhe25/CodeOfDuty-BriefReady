import { config } from '../config/env.js';
import { validateAnalyzePayload, validateAIAnalysisShape } from '../utils/validator.js';
import { createAIError } from '../utils/errors.js';
import {
  runFullGeminiAnalysis,
  runSectionRegeneration,
} from '../services/geminiService.js';
import {
  verifyTraceabilityWithMap,
  remapRequirementIdList,
  buildEvidenceSpans,
} from '../services/traceabilityService.js';
import { buildDependencyIntelligence } from '../services/dependencyService.js';
import { prioritizeClarifications } from '../services/priorityService.js';
import {
  buildDecisionMap,
  buildStructuredBrief,
} from '../services/briefService.js';

/**
 * POST /api/analyze
 * Runs the full evidence-linked requirement intelligence pipeline,
 * or regenerates a single selected section of the project brief.
 */
export async function analyzeRequest(req, res, next) {
  const startedAt = Date.now();

  try {
    const validated = validateAnalyzePayload(req.body);

    if (validated.mode === 'regenerate_section') {
      const regenerated = await runSectionRegeneration({
        clientRequest: validated.clientRequest,
        section: validated.section,
        currentContext: validated.currentContext,
      });

      return res.status(200).json({
        success: true,
        mode: 'regenerate_section',
        data: {
          section: validated.section,
          textContent: regenerated.textContent || null,
          listItems: Array.isArray(regenerated.listItems) ? regenerated.listItems : null,
          rationale: regenerated.rationale || '',
        },
        meta: {
          model: config.geminiModel,
          processingMs: Date.now() - startedAt,
          generatedAt: new Date().toISOString(),
        },
      });
    }

    // Step 1-3: Extract structured intelligence from Google Gemini
    const rawAI = await runFullGeminiAnalysis(validated.clientRequest, validated.projectHint);

    // Step 4: Validate structured AI response shape
    const shapeCheck = validateAIAnalysisShape(rawAI);
    if (!shapeCheck.valid) {
      throw createAIError(`AI output validation failed: ${shapeCheck.reason}`, {
        code: 'AI_INVALID_SCHEMA',
        retryable: true,
      });
    }

    // Step 5: Deterministic sequential ID assignment + verbatim quote verification
    const { requirements, idMap } = verifyTraceabilityWithMap(
      validated.clientRequest,
      rawAI.requirements
    );
    const validReqIds = new Set(requirements.map((r) => r.id));
    const evidenceSpans = buildEvidenceSpans(validated.clientRequest, requirements);

    // Step 6: Normalize contradictions with remapped sequential REQ-xx IDs
    const contradictions = Array.isArray(rawAI.contradictions)
      ? rawAI.contradictions
          .filter((c) => c && typeof c.title === 'string' && c.title.trim())
          .map((c, idx) => ({
            id: `CON-${String(idx + 1).padStart(2, '0')}`,
            title: c.title.trim(),
            description: String(c.description || '').trim(),
            severity: ['critical', 'high', 'medium'].includes(c.severity) ? c.severity : 'medium',
            relatedRequirementIds: remapRequirementIdList(
              c.relatedRequirementIds,
              idMap,
              validReqIds
            ),
            resolutionSuggestion: String(c.resolutionSuggestion || '').trim(),
          }))
      : [];

    // Remap dependency sourceDecisionId & question relatedRequirementIds BEFORE building graph/scores
    const remappedRawDeps = Array.isArray(rawAI.dependencies)
      ? rawAI.dependencies.map((d) => {
          const orig = typeof d?.sourceDecisionId === 'string' ? d.sourceDecisionId.trim().toUpperCase() : '';
          return {
            ...d,
            sourceDecisionId: idMap.get(orig) || orig,
          };
        })
      : [];

    const remappedRawQuestions = Array.isArray(rawAI.clarificationQuestions)
      ? rawAI.clarificationQuestions.map((q) => ({
          ...q,
          relatedRequirementIds: remapRequirementIdList(
            q?.relatedRequirementIds,
            idMap,
            validReqIds
          ),
        }))
      : [];

    // Step 7: Build Dependency & Impact Intelligence + graph data
    const { dependencies, graph, totalAffectedComponents } = buildDependencyIntelligence(
      remappedRawDeps,
      requirements
    );

    // Step 8: Adaptive Clarification Prioritisation (deterministic 4-factor weighted rubric)
    const clarificationQuestions = prioritizeClarifications(
      remappedRawQuestions,
      requirements,
      dependencies
    );

    // Step 9: Deterministic Decision Map & provenance-audited editable brief
    const decisionMap = buildDecisionMap({
      requirements,
      dependencies,
      clarificationQuestions,
      contradictions,
      totalAffectedComponents,
    });

    const brief = buildStructuredBrief({
      rawAI,
      requirements,
      dependencies,
      clarificationQuestions,
      contradictions,
      originalRequest: validated.clientRequest,
      idMap,
    });

    return res.status(200).json({
      success: true,
      mode: 'full_analysis',
      data: {
        originalRequest: validated.clientRequest,
        projectTitle: brief.projectTitle,
        domain: brief.domain,
        executiveSummary: String(rawAI.executiveSummary || brief.overview).trim(),
        requirements,
        evidenceSpans,
        contradictions,
        dependencies,
        dependencyGraph: graph,
        clarificationQuestions,
        decisionMap,
        brief,
      },
      meta: {
        model: config.geminiModel,
        processingMs: Date.now() - startedAt,
        generatedAt: new Date().toISOString(),
        pipelineSteps: [
          'Input validated',
          'Requirements extracted with Gemini',
          'Structured JSON schema validated',
          'Evidence traceability verified verbatim',
          'Dependencies & downstream impacts mapped',
          'Clarification questions scored transparently',
          'Decision Map & editable brief generated',
        ],
      },
    });
  } catch (err) {
    return next(err);
  }
}
