import { config } from '../config/env.js';
import { createValidationError } from './errors.js';

export const ALLOWED_REGENERATE_SECTIONS = Object.freeze([
  'overview',
  'businessObjective',
  'risks',
  'deliverables',
  'acceptanceCriteria',
  'timelineAssessment',
]);

/**
 * Validates and normalizes incoming /api/analyze requests.
 * Supports full analysis (default) and targeted brief section regeneration.
 */
export function validateAnalyzePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createValidationError('Request body must be a valid JSON object.');
  }

  const mode = body.mode === 'regenerate_section' ? 'regenerate_section' : 'full_analysis';
  const rawText = typeof body.clientRequest === 'string' ? body.clientRequest : '';
  const clientRequest = rawText.replace(/\r\n/g, '\n').trim();

  if (!clientRequest) {
    throw createValidationError('Please enter a client request to analyze.', {
      field: 'clientRequest',
    });
  }

  if (clientRequest.length < config.minRequestChars) {
    throw createValidationError(
      `Client request is too short (${clientRequest.length} characters). Please provide at least ${config.minRequestChars} characters so BriefReady can extract meaningful requirements.`,
      {
        field: 'clientRequest',
        minLength: config.minRequestChars,
        actualLength: clientRequest.length,
      }
    );
  }

  if (clientRequest.length > config.maxRequestChars) {
    throw createValidationError(
      `Client request exceeds the maximum allowed length of ${config.maxRequestChars.toLocaleString()} characters.`,
      {
        field: 'clientRequest',
        maxLength: config.maxRequestChars,
        actualLength: clientRequest.length,
      }
    );
  }

  // Guard against degenerate non-text gibberish (e.g., only punctuation/symbols)
  const alphanumericCount = (clientRequest.match(/[a-zA-Z0-9]/g) || []).length;
  if (alphanumericCount < 8) {
    throw createValidationError(
      'Client request does not contain enough readable text to analyze. Please describe the project goals or features.',
      { field: 'clientRequest' }
    );
  }

  if (mode === 'regenerate_section') {
    const section = typeof body.section === 'string' ? body.section.trim() : '';
    if (!ALLOWED_REGENERATE_SECTIONS.includes(section)) {
      throw createValidationError(
        `Invalid section "${section}". Allowed sections: ${ALLOWED_REGENERATE_SECTIONS.join(', ')}.`,
        { field: 'section', allowed: ALLOWED_REGENERATE_SECTIONS }
      );
    }

    const currentContext =
      body.currentContext && typeof body.currentContext === 'object' ? body.currentContext : {};

    return {
      mode,
      clientRequest,
      section,
      currentContext,
    };
  }

  const projectHint =
    typeof body.projectHint === 'string' ? body.projectHint.trim().slice(0, 200) : '';

  return {
    mode,
    clientRequest,
    projectHint,
  };
}

/**
 * Validates that the parsed AI payload contains the core collections we expect.
 */
export function validateAIAnalysisShape(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, reason: 'AI response was not a JSON object.' };
  }

  if (!Array.isArray(parsed.requirements) || parsed.requirements.length === 0) {
    return { valid: false, reason: 'AI response did not include any extracted requirements.' };
  }

  if (!parsed.brief || typeof parsed.brief !== 'object') {
    return { valid: false, reason: 'AI response was missing the structured project brief object.' };
  }

  return { valid: true };
}
