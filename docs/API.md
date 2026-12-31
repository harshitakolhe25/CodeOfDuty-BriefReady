# BriefReady API Documentation

Base URL (local): `http://localhost:5000`

All responses use JSON. The Google Gemini API key is strictly stored on the backend (`backend/.env`) and is never exposed to clients.

---

## 1. `GET /api/health`

Checks backend liveness and whether `GEMINI_API_KEY` is configured (without exposing the key).

### Response (`200 OK`)
```json
{
  "success": true,
  "status": "ok",
  "service": "briefready-api",
  "version": "1.0.0",
  "timestamp": "2026-12-31T13:50:00.000Z",
  "uptimeSeconds": 124,
  "ai": {
    "provider": "google-gemini",
    "model": "gemini-3.5-flash-lite",
    "configured": true
  }
}
```

---

## 2. `POST /api/analyze`

Runs the full evidence-linked requirement intelligence pipeline or regenerates a single selected section of the project brief.

### Mode A: Full Analysis (Default)

#### Request Body
```json
{
  "clientRequest": "Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks.",
  "projectHint": "Optional background context (max 200 chars)"
}
```

#### Validation Rules
- `clientRequest`: required string, `15` to `15,000` characters, at least 8 alphanumeric characters.
- Rate limited via `express-rate-limit` (default: 40 requests / 15 minutes per IP).
- JSON body capped at `100kb`.

#### Processing Pipeline
1. Input validation (`src/utils/validator.js`)
2. Structured JSON extraction via Google Gemini (`src/services/geminiService.js`)
3. Output shape validation (`validateAIAnalysisShape`)
4. Deterministic verbatim quote verification (`src/services/traceabilityService.js`)
5. Dependency & impact graph generation (`src/services/dependencyService.js`)
6. Transparent 4-factor clarification scoring (`src/services/priorityService.js`)
7. Decision Map & structured brief assembly (`src/services/briefService.js`)

#### Response (`200 OK`)
Returns `{ success: true, mode: "full_analysis", data, meta }`, where `data` includes:
- `originalRequest`: normalized client request text
- `projectTitle`, `domain`, `executiveSummary`
- `requirements[]`: each with `id`, `title`, `description`, `category`, `classification` (`confirmed` | `unclear` | `missing`), `evidenceType`, `sourcePhrase`, `startIndex`, `endIndex`, `verifiedInSource`, `evidenceWarning`, `noEvidenceText`, `interpretation`, `ambiguityReason`, `needsHumanReview`
- `evidenceSpans[]`: verified highlight coordinates
- `contradictions[]`: conflicting requirements or feasibility tensions
- `dependencies[]` & `dependencyGraph`: `{ decisionNodes, componentNodes, edges }`
- `clarificationQuestions[]`: sorted descending by deterministic score (`0–100`)
- `decisionMap`: `{ counts, readiness: { index, label, formulaDescription }, lanes }`
- `brief`: full editable structured project brief with provenance tags

### Mode B: Regenerate Single Brief Section

```json
{
  "mode": "regenerate_section",
  "section": "risks",
  "clientRequest": "Original client request...",
  "currentContext": {
    "projectTitle": "Clothing E-Commerce Website",
    "domain": "E-Commerce"
  }
}
```

Allowed `section` values:
`overview`, `businessObjective`, `risks`, `deliverables`, `acceptanceCriteria`, `timelineAssessment`.

---

## Error Responses

All errors share a consistent shape:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please enter a client request to analyze.",
    "retryable": false
  }
}
```

| HTTP | Code | Meaning |
|------|------|---------|
| `400` | `VALIDATION_ERROR` / `INVALID_JSON` | Empty, too short, too long, malformed JSON, or invalid section |
| `403` | `CORS_BLOCKED` | Origin not in `CORS_ORIGIN` allowlist |
| `404` | `NOT_FOUND` | Unknown API route |
| `429` | `RATE_LIMIT_EXCEEDED` / `AI_RATE_LIMITED` | Rate limit or Gemini quota reached |
| `502` | `AI_AUTH_FAILED` / `AI_MODEL_UNAVAILABLE` / `AI_MALFORMED_JSON` | Gemini credential, model, or parsing issue |
| `503` | `AI_CONFIG_MISSING` / `AI_NETWORK_ERROR` | Missing `GEMINI_API_KEY` or upstream network failure |
| `504` | `AI_TIMEOUT` | Gemini request exceeded server timeout |

---

## Transparent Priority Scoring Formula

Questions are scored deterministically on the backend (never arbitrary LLM numbers):

```
score = round(((scopeImpact × 0.30) + (technicalDependencies × 0.30) + (implementationImportance × 0.20) + (assumptionRisk × 0.20)) / 5 × 100)
```

If a question maps to a dependency chain affecting 4+ components, `technicalDependencies` is floor-adjusted upward (4 for 4 components, 5 for 5+ components).

| Score Range | Tier |
|-------------|------|
| `80 – 100` | Critical |
| `60 – 79` | High |
| `40 – 59` | Medium |
| `0 – 39` | Low |
