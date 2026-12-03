# Session Handoff — Cryptography Museum

## Executive Summary
- Completed **Sprint 0 (`M1 — Baseline & Quality Gate`)** (`ARJ-5`–`ARJ-9`, `ARJ-31`, `ARJ-32`, merged via PR #439).
- Implemented **Sprint 1 (`M2 — 2D Museum & Exhibit Catalogue`)** across **5 stacked feature branches** (`ARJ-33`, `ARJ-11`, `ARJ-10`, `ARJ-12`, `ARJ-13`, `ARJ-14`, `ARJ-15`, `ARJ-16` -> `In Review`).
- Implemented **Sprint 2 (`M3 — Guided Learning Paths`)** across **5 stacked feature branches** (`ARJ-17`, `ARJ-18`, `ARJ-19`, `ARJ-20`, `ARJ-34`, `ARJ-21` -> `In Review`):
  - **Wave 1 (`ARJ-17`, branch `feat/arj-17-learning-paths-curriculum`)**: Created `web/src/data/learningPaths.ts` (zero `three` imports) defining 3 versioned paths (`history-of-secret-writing`, `mathematics-behind-cryptography`, `modern-cryptographic-engineering`) and 16 ordered steps with worked examples, measurable objectives, non-conflated Path B primitives (encryption vs. key exchange vs. digital signatures), and objective-aligned knowledge checks with per-option explanatory feedback, plus `learningPaths.test.ts` (7/7 passed).
  - **Wave 2 (`ARJ-18`, branch `feat/arj-18-learning-paths-routes`)**: Added `/learn`, `/learn/[pathSlug]`, `/learn/[pathSlug]/not-found.tsx`, `/learn/[pathSlug]/[stepSlug]`, `Learn` nav links in `SiteHeader.tsx`, `SiteFooter.tsx`, and `web/app/page.tsx`, registered all 20 `/learn/**` routes in `web/app/sitemap.ts`, and added `learnRoutes.test.tsx`.
  - **Wave 3A (`ARJ-19`, `ARJ-20`, branch `feat/arj-19-20-progress-and-checks`)**: Created `web/src/lib/learningProgress.ts` (`cryptography-museum-learning-progress-v1`, strictly separate from `cryptography-museum-passport-v1`, with v0 migration, corrupt-JSON fallback, and `localStorage` error resilience), `useLearningProgress.ts`, `PathCardProgress.tsx`, `PathOverviewClient.tsx` (inline confirmation-gated reset + privacy notice + completion summary), `KnowledgeCheck.tsx` (`<fieldset>`/`<legend>`, `aria-live="polite"`, explanatory feedback), `StepInteractiveClient.tsx`, and unit tests (`learningProgress.test.ts`, `KnowledgeCheck.test.tsx`).
  - **Wave 3B (`ARJ-34`, branch `feat/arj-34-source-remaining-exhibits`)**: Verified live primary references via web search and populated `learningObjectives`, `explanation`, `references` (with `accessedAt`), and `contentStatus: 'sourced'` for all remaining 17 exhibits in `web/src/data/exhibitCatalog.ts`. `getCatalogContentGaps(EXHIBIT_CATALOG)` now returns `[]` across all 25 exhibits.
  - **Wave 4 (`ARJ-21`, branch `feat/arj-21-learning-paths-qa`)**: Added `web/tests/e2e/museum-learn.spec.ts` covering WebGL-disabled rendering, 0 `.glb` requests, full learner journey (wrong -> retry -> right -> reload persistence -> completion summary -> confirmation reset with passport preservation), responsive zero-overflow (`375/390/768/1280`), heading hierarchy, skip-link focus, keyboard-only quiz, and reduced motion. Fixed mobile nav wrapping in `SiteHeader.tsx` for 375px viewports.
- **Started Sprint 3 (`M4 — TLS 1.3 Protocol Experience`)**:
  - **Wave 1 (`ARJ-22`, branch `feat/arj-22`)**: Created `web/src/data/tls13Walkthrough.ts` (zero `three` imports) defining the RFC 8446-backed 7-stage Full 1-RTT Handshake walkthrough (`TLS13_STAGES`), `TLS13_KEY_SCHEDULE` (`Early Secret` -> `Handshake Secret` -> `Master Secret` via `HKDF-Extract` / `Derive-Secret` / `HKDF-Expand-Label`), `TLS13_GLOSSARY` (7 core terms), and `validateTls13Walkthrough(stages, catalog)`, plus `web/src/data/__tests__/tls13Walkthrough.test.ts` (9/9 passed).
  - **Wave 2 (`ARJ-23`, branch `feat/arj-23`)**:
    - Created `web/src/components/protocols/TlsHandshakeTimeline.tsx` (`'use client'`, zero `three` imports, zero network requests) rendering all 7 `TLS13_STAGES` in RFC 8446 order with `Stage X of 7` status indicator, `Previous Stage` / `Next Stage` controls, direct stage-jump bar (`aria-current="step"`), `Simplified Overview` vs. `Detailed Protocol` toggle preserving the active stage, deterministic synthetic payload inspector labeled `Illustrative synthetic example — not wire-compatible`, and canonical `/exhibits/[slug]` links.
    - Created `web/app/protocols/tls-1-3/page.tsx` (Server Component) with `<main id="main-content" tabIndex={-1}>`, bare `metadata` (`title: 'TLS 1.3 Protocol Walkthrough'`, `alternates: { canonical: '/protocols/tls-1-3' }`), educational-only notice (`data-testid="tls-educational-notice"`), and clean commented section slots for `ARJ-24` and `ARJ-25`.
    - Wired `/protocols/tls-1-3` into `web/src/components/site/SiteHeader.tsx` (`activeRoute="protocols"`, `TLS 1.3` link), `web/src/components/site/SiteFooter.tsx`, `web/app/page.tsx`, and `web/app/sitemap.ts`.
    - Added `web/src/components/protocols/__tests__/TlsHandshakeTimeline.test.tsx` and updated `web/app/__tests__/sitemap.test.ts`.
  - **Wave 3 (`ARJ-24`, branch `feat/arj-24`)**:
    - Created `web/src/components/protocols/TlsKeyScheduleDiagram.tsx` (`'use client'`, zero `three` imports, zero network requests) rendering the RFC 8446 §7.1 HKDF key schedule ladder (`Early Secret` → `Handshake Secret` → `Handshake Traffic Secrets` → `Master Secret` → `Application Traffic Keys & Per-Record IV`) with `HKDF-Extract`, `Derive-Secret`, and `HKDF-Expand-Label` steps, keyboard-accessible node selection (`aria-current="step"`, `aria-live="polite"`), inputs, transcript-hash context, derived outputs, security properties, conceptual/illustrative labeling (`not wire-compatible`), and explicit cryptographic role separation cards (`Key Establishment (ECDHE)`, `Key Derivation (HKDF)`, `Authentication (Certificate + CertificateVerify)`, `Transcript Integrity (Finished HMAC)`, and `Record Protection (AEAD)`) linking to `/exhibits/hkdf`, `/exhibits/rsa-signatures`, `/exhibits/sha256`, `/exhibits/hmac-hash`, `/exhibits/aes-gcm`, `/exhibits/diffie-hellman`, `/exhibits/ecc`, and `/exhibits/otp-chacha20`.
    - Integrated `TlsKeyScheduleDiagram` into `web/app/protocols/tls-1-3/page.tsx` under `HKDF Key Schedule & Cryptographic Roles`.
    - Added `web/src/components/protocols/__tests__/TlsKeyScheduleDiagram.test.tsx` covering RFC 8446 §7.1 progression, node inspection, role separation, exhibit links, deterministic rendering, and zero `three` imports.
  - **Wave 4 (`ARJ-25`, branch `feat/arj-25`)**:
    - Added `TlsReference` and `TLS13_REFERENCES` to `web/src/data/tls13Walkthrough.ts` with 5 live-verified (HTTP 200 on `2026-12-03`) normative references: `RFC 8446`, `RFC 5869`, `NIST SP 800-56C Rev. 2`, `NIST SP 800-38D`, and `IANA TLS Parameters`.
    - Created `web/src/components/protocols/TlsGlossaryAndReferences.tsx` (pure Server Component, zero `three` imports, zero network requests) rendering all 7 `TLS13_GLOSSARY` terms with RFC 8446 citations and canonical `/exhibits/[slug]` links, side-by-side protocol comparison cards (`TLS 1.3 vs. TLS 1.2` and `Full 1-RTT vs. PSK Resumption & 0-RTT`), normative references with `accessedAt` verification dates, and an explicit educational visualization scope & limitations notice.
    - Wired `TlsGlossaryAndReferences` into `web/app/protocols/tls-1-3/page.tsx` under `Glossary, Protocol Comparisons & References`.
    - Added `web/src/components/protocols/__tests__/TlsGlossaryAndReferences.test.tsx` and updated `web/src/data/__tests__/tls13Walkthrough.test.ts`.
  - **Wave 5 (`ARJ-26`, branch `feat/arj-26`)**:
    - Added `web/tests/e2e/museum-tls13.spec.ts` (8 Playwright E2E tests) verifying `/protocols/tls-1-3` with WebGL disabled (`0` `<canvas>`, `0` `.glb` requests, `0` external host requests excluding dev Vercel Analytics), educational/illustrative notices, all 7 glossary terms and 5 normative references, 7-stage handshake navigation (Forward/Back/jump + `Simplified Overview` / `Detailed Protocol` toggle), 5-node HKDF Key Schedule inspection, 5 cryptographic role cards, `/exhibits/hkdf` navigation, responsive zero horizontal overflow (`375x667`, `390x844`, `768x1024`, `1280x800`), valid heading hierarchy, skip-link activation (`Enter` → `#main-content`), keyboard-only interaction, and `reducedMotion: 'reduce'`.
    - Verified full quality gates: `python3 -m pytest -q` (**963 passed**, 5 warnings), `python3 -m pylint methods/` (**10.00/10**), `npm test -- --watchAll=false` (**30 suites / 228 tests passed**), `npx tsc --noEmit` (**0 errors**), `npm run lint` (**0 errors**, 13 pre-existing warnings), `npx -y fallow dead-code` (**0 issues**), Playwright E2E (`museum-tls13.spec.ts` + `museum-learn.spec.ts` + `museum-2d-smoke.spec.ts` + `museum-2d-a11y.spec.ts`: **52/52 passed**), and `Snyk__snyk_code_scan` (**0 issues**).

## Active State & Branches
- **Sprint 1 (M2) branches on `origin`**:
  1. `feat/arj-33-nist-rfc-kats` (base: `main`)
  2. `feat/arj-11-canonical-exhibit-catalog` (base: `main`)
  3. `feat/arj-10-12-2d-homepage-catalogue` (base: `feat/arj-11-canonical-exhibit-catalog`)
  4. `feat/arj-13-14-exhibit-detail-pages` (base: `feat/arj-10-12-2d-homepage-catalogue`)
  5. `feat/arj-15-16-metadata-sitemap-a11y-qa` (base: `feat/arj-13-14-exhibit-detail-pages`)
- **Sprint 2 (M3) branches on `origin`** (stacked on `feat/arj-15-16-metadata-sitemap-a11y-qa`):
  6. `feat/arj-17-learning-paths-curriculum` (base: `feat/arj-15-16-metadata-sitemap-a11y-qa`)
  7. `feat/arj-18-learning-paths-routes` (base: `feat/arj-17-learning-paths-curriculum`)
  8. `feat/arj-19-20-progress-and-checks` (base: `feat/arj-18-learning-paths-routes`)
  9. `feat/arj-34-source-remaining-exhibits` (base: `feat/arj-19-20-progress-and-checks`)
  10. `feat/arj-21-learning-paths-qa` (base: `feat/arj-34-source-remaining-exhibits`)
- **Verified quality gates (Wave 4 tip)**:
  - `python3 -m pytest -q`: **941 passed**, 5 warnings (`963 passed` on `feat/arj-33-nist-rfc-kats`)
  - `python3 -m pylint methods/`: **10.00/10**
  - `cd web && npm test -- --watchAll=false`: **26 suites passed** (201 tests)
  - `cd web && npx tsc --noEmit`: **0 errors**
  - `cd web && npm run lint`: **0 errors**, 13 pre-existing warnings
  - `cd web && npx -y fallow dead-code`: **0 issues**
  - Playwright E2E (`museum-learn.spec.ts` + `museum-2d-smoke.spec.ts` + `museum-2d-a11y.spec.ts` against Next dev on port 3099): **44/44 passed**
  - `Snyk__snyk_code_scan`: **0 issues** across all scanned Sprint 2 files
  - `graphify update .`: Updated (`2786 nodes, 4836 edges, 164 communities`)

## Next Steps (Sprint 3 — `M4 — TLS 1.3 Walkthrough`)
1. `ARJ-22` (`feat/arj-22`): Merged to `main` (`#452`).
2. `ARJ-23` (`feat/arj-23`): Merged to `main`.
3. `ARJ-24` (`feat/arj-24`): Implemented and verified (`npm test`: 29 suites / 222 tests passed, `tsc --noEmit`: 0 errors, `npm run lint`: 0 errors / 13 pre-existing warnings, `fallow dead-code`: 0 issues, `Snyk__snyk_code_scan`: 0 issues).
4. `ARJ-25` (`feat/arj-25`): Implemented and verified (`npm test`: 30 suites / 228 tests passed, `tsc --noEmit`: 0 errors, `npm run lint`: 0 errors / 13 pre-existing warnings, `fallow dead-code`: 0 issues, `Snyk__snyk_code_scan`: 0 issues).
5. `ARJ-26` (`feat/arj-26`): Implemented and verified (`museum-tls13.spec.ts`: 8/8 passed; full E2E regression suite: 52/52 passed; `pytest`: 963 passed; `pylint`: 10.00/10; `jest`: 30 suites / 228 tests passed; `tsc`: 0 errors; `eslint`: 0 errors; `fallow`: 0 issues; `Snyk__snyk_code_scan`: 0 issues).
6. Proceed to `ARJ-27` (Perform release candidate audit and fix launch blockers).
