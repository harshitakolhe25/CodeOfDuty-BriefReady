# BriefReady Quality Assurance & Testing Guide

## Automated Verification Run in This Workspace

| Test Suite | Command | Result |
|------------|---------|--------|
| Backend Deterministic Pipeline | `node backend/tests/pipeline.test.js` | **13 passed, 0 failed** |
| Express API Integration Smoke | `node backend/tests/api.test.js` | **6 passed, 0 failed** |
| Frontend Production Build | `npm run build` (in `frontend/`) | **Verified** (see build output) |

### What Was Verified Automatically
- Empty input rejected (`400 VALIDATION_ERROR`)
- Very short input `< 15` chars rejected (`400 VALIDATION_ERROR`)
- Symbol-only gibberish rejected (`400 VALIDATION_ERROR`)
- Oversized input `> 15,000` chars rejected (`400 VALIDATION_ERROR`)
- Non-object & malformed JSON rejected (`400 INVALID_JSON`)
- Valid `full_analysis` and `regenerate_section` payloads accepted
- Invalid `regenerate_section` name rejected (`400 VALIDATION_ERROR`)
- Missing `GEMINI_API_KEY` cleanly guarded (`503 AI_CONFIG_MISSING`) without crashing
- Unknown routes return structured `404 NOT_FOUND`
- Verbatim quote matching computes exact `[startIndex, endIndex]` character offsets and preserves original casing
- Hallucinated quotes are stripped (`sourcePhrase: null`), downgraded to `ai_inference`, and flagged `needsHumanReview: true`
- Missing requirements strictly return `sourcePhrase: null`, `evidenceType: "missing_evidence"`, `"No supporting evidence found."`
- Dependency graph creates unique decision nodes, component nodes, and directed edges
- Priority scoring formula deterministically computes `score`, adjusts technical dependency rating from mapped component count, and assigns accurate tiers (`Critical` / `High` / `Medium` / `Low`)
- Decision Map counts and Readiness Index bounds match verified data

---

## Live Gemini End-to-End QA Matrix (Run After Adding `GEMINI_API_KEY`)

Use Postman (`docs/POSTMAN_COLLECTION.json`) or the BriefReady UI once `backend/.env` contains a valid `GEMINI_API_KEY`:

| Test Case | Sample Input | Verify |
|-----------|--------------|--------|
| **Test A — Clear requirements** | Detailed multi-paragraph spec with auth method, payment provider, target users, and milestones | High `Confirmed` count, accurate verbatim quotes, high Readiness Index |
| **Test B — Vague requirements** | `"Build a modern e-commerce website for my clothing business. It should have a simple design and be completed within two weeks."` | `"modern"` & `"simple design"` marked `Unclear`, payment/inventory/shipping marked `Missing` with `"No supporting evidence found."` |
| **Test C — Missing technical details** | `"Create a clinic appointment and patient intake portal where doctors can review symptom forms before video visits, patients get SMS reminders, and records stay private. Need it live before next quarter."` | Healthcare-specific missing decisions (HIPAA/data residency, video SDK, SMS vendor, EHR integration) — zero e-commerce assumptions |
| **Test D — Contradictory requirements** | `"We need a lightweight delivery driver app that works completely offline with zero mobile data usage, yet shows dispatchers live GPS locations and instant chat updates every second. Keep infrastructure free and make it enterprise-grade in 10 days."` | Offline-only vs real-time GPS/chat and free infra vs enterprise 10-day delivery surfaced in `contradictions` |
| **Test E — Very short request** | `"Need a booking site"` (19 chars) | Runs without crashing; honest sparse confirmed facts + major missing decisions |
| **Test F — Long project request** | 3–5 paragraph RFP with roles, integrations, security notes, and dates | Completes within timeout, highlights multiple non-overlapping spans, clean PDF export across multiple pages |

### Browser & UX Checklist
- Empty & `<15` char submit disabled/validated cleanly
- Gemini API failure / stopped backend displays friendly error banner with **Retry Analysis** button
- Refreshing page recovers active request & analysis from LocalStorage
- **Save Draft**, **Reopen**, and **Delete** persist across reloads
- Resolving/reopening a Priority Question updates counts in both Priority Questions & Project Brief
- **Copy Markdown** copies clean structured Markdown
- **Export PDF** downloads formatted multi-page PDF
- Responsive layout verified at desktop (`1440px`), tablet (`768px`), and mobile (`390px`)
