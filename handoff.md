# Session Handoff — Cryptography Museum

## Latest Session — Archival Exhibition Catalogue Redesign (`feat/archival-redesign-unslop`)
- Replaced the dark-slate + amber-gold + Cinzel/Plus Jakarta Sans template across the entire 2D site and 3D HUD/Workbench overlays with the **Archival Exhibition Catalogue** design system:
  - **Palette & Tokens (`web/tailwind.config.ts`, `web/app/globals.css`, `web/app/layout.tsx`)**: Light cotton-paper ground (`#F6F4EE`), recessed folio surfaces (`#ECE9E0`), raised specimen sheets (`#FAF9F5`), deep carbon ink (`#14161A`), hairline rules (`#D4CFC2`), Prussian blue (`#1B3B6F`) primary accent, vermilion (`#A82E24`) alerts/ciphertext highlights, and verdigris (`#1F5E4B`) verified states. Replaced `Cinzel` + `Plus Jakarta Sans` with `Source Serif 4` + `Archivo` + `JetBrains Mono`.
  - **Shared Chrome (`SiteHeader.tsx`, `SiteFooter.tsx`, `ApiStatusDot.tsx`)**: Removed `◈` unicode diamonds, nav icon-spam, and dark amber alert banners; replaced with a hairline-ruled editorial masthead and colophon.
  - **Homepage (`web/app/page.tsx`, `web/src/components/home/HomeCipherSpecimen.tsx`)**: Replaced the 4-button hero, card grids, and "Works Without WebGL" disclaimer cards with an exhibition opening spread featuring a live interactive Caesar/Atbash/Vigenère cipher specimen, ruled 3-wing curatorial index, accession-numbered (`EX-01`..`EX-25`) featured exhibit ledger, and study/TLS 1.3 monograph pathways.
  - **Exhibits, Learn & TLS 1.3**: Overhauled `/exhibits`, `/exhibits/[slug]`, `/learn`, `/learn/[pathSlug]`, `/learn/[pathSlug]/[stepSlug]`, and `/protocols/tls-1-3` into ruled monograph dossiers, syllabus tables, and technical specification plates (zero heading eyebrows/kickers, zero card-soup).
  - **3D Museum HUD & Workbench (`web/app/3d/page.tsx`, `MuseumHUD.tsx`, `MuseumCanvas.tsx`, `MobileNavPad.tsx`, `ArtifactMetadataDrawer.tsx`, `StatueCuratorialDrawer.tsx`, `WorkbenchPanel.tsx`, and 24 workbench child views)**: Harmonized all floating HUD bars, the SVG 2D blueprint floorplan, drawers, and interactive cipher/statue labs with the archival palette while preserving WebGL canvas isolation and OrbitControls invariants.
- **Verified**:
  - `cd web && npx tsc --noEmit`: **0 errors**
  - `cd web && npm run lint`: **0 errors** (13 pre-existing warnings)
  - `cd web && npm test -- --watchAll=false`: **30/30 suites, 228/228 tests passed**
  - Playwright E2E (`museum-2d-smoke`, `museum-2d-a11y`, `museum-learn`, `museum-tls13` against `127.0.0.1:3099`): **52/52 passed**
  - Visual screenshot review completed at desktop (`1280x800`) and mobile (`390x844`) viewports.
  - `graphify update .`: synced (`2932 nodes, 5120 edges, 149 communities`).
  - Note: `Snyk__snyk_code_scan` requires `snyk_auth` in this session; `next build` requires outbound access to `fonts.googleapis.com` (blocked in local offline sandbox; `next dev` verified cleanly).
- **Immediate Next Steps**:
  - Push `feat/archival-redesign-unslop` and open a Pull Request (`gh pr create`) once reviewed.

---

## Previous Sprint Summary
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

## Sprint 4 (`M5 — Launch & Adoption`) — `ARJ-27` Release Candidate Audit

### Blockers Resolved
- **Critical/High Production Dependency Vulnerabilities**: `npm audit --omit=dev` and `Snyk__snyk_sca_scan` flagged Critical/High vulnerabilities in `next@16.2.9` (fixed in `16.4.5+`), `postcss@8.4.31`, `sharp@0.34.5`, `nanoid@3.3.12`, and `source-map-js`. Upgraded `next` and `eslint-config-next` from `16.2.9` to `^16.5.0` and ran `npm audit fix` in `web/` (`web/package.json`, `web/package-lock.json`). Post-fix `npm audit --omit=dev` and `Snyk__snyk_sca_scan` both report **0 vulnerabilities**.
- **Zero open critical/high launch blockers** remain across backend, frontend, 2D routes, `/learn`, `/protocols/tls-1-3`, `/3d`, accessibility, or security.

### Full Verification Matrix (Post-Fix)
| Gate | Command / Tool | Result |
| :--- | :--- | :--- |
| Backend unit & KAT suite | `python3 -m pytest -q` | **963 passed**, 5 warnings |
| FastAPI backend suite | `python3 -m pytest web/api/test_main.py -q` | **413 passed**, 2 warnings (before lockfile-only web bump; included in full 963 pytest run post-fix) |
| Python static lint | `python3 -m pylint methods/` | **10.00/10** |
| Frontend ESLint | `cd web && npm run lint` | **0 errors**, 13 pre-existing warnings |
| Frontend TypeScript | `cd web && npx tsc --noEmit` | **0 errors** |
| Frontend Jest suite | `cd web && npm test -- --watchAll=false` | **30 suites / 228 tests passed** |
| Dead-code audit | `cd web && npx --yes fallow dead-code` | **0 issues** |
| Production build | `cd web && npx next build --webpack` | **0 errors** (`Next.js 16.5.0`, 54/54 static/SSG routes generated) |
| Production E2E preview | `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3099 npx playwright test --config=playwright.config.ts --reporter=list` (against `next start -p 3099` + `uvicorn` with `DISABLE_RATE_LIMIT=1` & `NO_PROXY=127.0.0.1,localhost`) | **162/162 passed** (all 11 specs across 2D, `/learn`, `/protocols/tls-1-3`, `/3d`, mobile, a11y, reduced motion, and backend roundtrips) |
| Snyk SAST | `Snyk__snyk_code_scan` | **0 High/Medium** (10 Low `HardcodedNonCryptoSecret/test` findings on known-answer test vectors in `methods/modern/tests/test_aead.py` and `web/api/test_main.py`) |
| Snyk SCA | `Snyk__snyk_sca_scan` (`web/package.json`) | **0 issues** (`issueCount: 0`) |
| Production npm audit | `cd web && npm audit --omit=dev` | **0 vulnerabilities** |

### Known Limitations & Non-Blocking Items
1. **Local Sandbox Turbopack Google Fonts Fetch**: In environments routing HTTPS through a local MITM proxy CA (`NODE_EXTRA_CA_CERTS`), `next build` (Turbopack default) fails to fetch `Cinzel`, `JetBrains Mono`, and `Plus Jakarta Sans` from `fonts.googleapis.com` (`npx next build --webpack` succeeds). CI (`ubuntu-24.04`) and Vercel build without a local MITM proxy, so `web/package.json` `"build": "next build"` was intentionally preserved.
2. **Parallel Playwright Rate Limiting**: Running Playwright with 5 parallel workers against `127.0.0.1:8000` exceeds FastAPI's `RateLimitMiddleware` default (`120 req/60s` per IP). CI runs with `workers: 1`; local parallel E2E runs should set `DISABLE_RATE_LIMIT=1` on the test backend.
3. **Non-Blocking Warnings & Test-Vector Findings**:
   - 13 pre-existing ESLint warnings (unused vars and `react-hooks/set-state-in-effect` in `ExhibitCatalogueClient.tsx`, `MuseumCanvas.tsx`, `WorkbenchPanel.tsx`).
   - 10 Low-severity Snyk `HardcodedNonCryptoSecret/test` findings on NIST/RFC known-answer test keys in `methods/modern/tests/test_aead.py` and `web/api/test_main.py` (retained intentionally for KAT integrity).
   - 5 pytest warnings (`StarletteDeprecationWarning`, `RuntimeWarning` in `lorenz/tests/test_main.py`, and intentional `SecurityWarning`s for MD5/SHA-1 educational demonstrations).
4. **Educational Scope**: `/protocols/tls-1-3` uses deterministic synthetic handshake/key-schedule examples (`not wire-compatible`) and cipher workbenches are for educational demonstration only.

### Next Steps (`M5 — Launch & Adoption`)
1. `ARJ-28` (`feat/arj-28`): Rewrote `README.md` and published `docs/architecture.md` (in review).
2. `ARJ-29`: Create launch demo, screenshots, and contributor starter issues.
3. `ARJ-30`: Plan and execute staged public launch.

## Sprint 4 (`M5 — Launch & Adoption`) — `ARJ-28` README & Technical Architecture Guide
- **Branch**: `feat/arj-28`
- **Files Inspected**: `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `pytest.ini`, `web/package.json`, `web/next.config.js`, `web/vercel.json`, `web/app/api/health/route.ts`, `web/app/sitemap.ts`, `web/app/3d/page.tsx`, `web/src/lib/siteUrl.ts`, `web/src/data/exhibitCatalog.ts`, `web/src/data/learningPaths.ts`, `web/src/data/tls13Walkthrough.ts`, `web/src/components/museum/museumData.ts`, `web/api/main.py`, `.github/workflows/ci.yml`, `scripts/diagnose.py`.
- **Files Updated / Created**:
  - `README.md`: Rewritten around live museum (`https://cryptography-delta.vercel.app`), feature tour (`/`, `/exhibits`, `/learn`, `/protocols/tls-1-3`, `/3d`), prominent ADR-002 educational-only disclaimer, 25-exhibit module table (fixing broken `methods.modern.shamir` link to `methods/modern/secret_sharing.py` and linking `digital_signatures.py` for HMAC and `symmetric.py` for AES-CBC), verified standalone Python usage snippet (`Enigma(Reflector, rotors, Plugboard, Keyboard)` + `process_message`, `AES-256-CBC`), clean-checkout setup/test commands aligned with `.github/workflows/ci.yml`, `pytest.ini`, and `web/package.json`, and live CI/license/stdlib badges.
  - `web/src/lib/siteUrl.ts`: Updated fallback URL from `https://cryptography-museum.vercel.app` to `https://cryptography-delta.vercel.app`.
  - `docs/architecture.md`: Published technical architecture guide covering Next.js App Router + FastAPI serverless rewrite topology (`VERCEL=1`, `VERCEL_URL` SSRF-safe health route, `VercelPathMiddleware`, `outputFileTracingExcludes`), LIFO ASGI middleware execution order (`Security Headers -> CORSMiddleware -> VercelPathMiddleware -> RateLimitMiddleware -> RequestSizeLimitMiddleware`), ADR-001 2D/3D bundle isolation and `museumData.ts` compatibility adapter, canonical data contracts (`exhibitCatalog.ts`, `learningPaths.ts`, `tls13Walkthrough.ts`), `methods/` stdlib engine, security middleware, and CI pipeline.
- **Verification**:
  - Relative markdown link check across `README.md` and `docs/architecture.md`: **0 missing targets**.
  - `python3 -m pytest -q`: **963 passed**, 5 pre-existing warnings.
  - `python3 -m pylint methods/`: **10.00/10**.
  - `cd web && npm test -- --watchAll=false`: **30 suites / 228 tests passed**.
  - `cd web && npx tsc --noEmit`: **0 errors**.
  - `cd web && npm run lint`: **0 errors**, 13 pre-existing warnings.
  - `cd web && npx --yes fallow dead-code`: **0 issues**.
  - `Snyk__snyk_code_scan`: **0 High/Medium** (10 pre-existing Low `HardcodedNonCryptoSecret/test` findings in `methods/modern/tests/test_aead.py` and `web/api/test_main.py`).
- **Remaining Placeholders for `ARJ-29`**:
  - `README.md` includes a `[!NOTE]` deferring hosted screenshots and walkthrough demo media to `ARJ-29` (no binary media committed to git).

## Sprint 4 (`M5 — Launch & Adoption`) — `ARJ-29` Launch Demo, Screenshots & Contributor Starter Issues
- **Branch**: `feat/arj-29`
- **Files Created / Updated**:
  - `.gitignore`: Added `artifacts/launch-media/` to enforce zero binary media commits.
  - `web/scripts/capture-launch-assets.mjs`: Deterministic Playwright Chromium capture script (`desktop` `1440×900` @ `2x` = `2880×1800`, `mobile` `390×844` @ `2x` = `780×1688`, `reducedMotion: 'reduce'`, fresh context with empty `localStorage`) capturing `/`, `/exhibits`, `/learn`, `/protocols/tls-1-3`, and `/3d` plus `manifest.json` with PNG IHDR pixel dimensions and byte sizes; includes repo-root path containment validation on `--out-dir`.
  - `web/package.json` & `web/.fallowrc.json`: Added `"capture:launch": "node scripts/capture-launch-assets.mjs"` and registered `scripts/capture-launch-assets.mjs` as a Fallow entry point.
  - `docs/launch-assets.md`: Capture commands/options, accessible alt text for all 10 screenshots, 60–90s launch demo storyboard + alt text, and GitHub Release asset (`gh release create launch-media-v1 ...`) / CDN hosting & `README.md` embed snippets.
  - `docs/good-first-issues.md`: 7 scoped contributor starter issues with labels, file pointers, acceptance criteria, verification commands, and `gh issue create` snippets.
  - `.github/ISSUE_TEMPLATE/`: Added `config.yml`, `bug_report.yml`, `feature_request.yml`, and `good_first_issue.yml`.
  - `CONTRIBUTING.md`: Updated with ADR-001/ADR-002 invariants, zero-binary-commit rule, all CI verification gates (`pytest`, `pylint`, `jest`, `tsc`, `eslint`, `fallow`, `next build`, Playwright E2E, `diagnose.py --check`), Python/Frontend standards, and PR review checklist.
  - `README.md`: Cross-linked `docs/launch-assets.md` and `docs/good-first-issues.md`.
- **Capture Script Run Results (`LAUNCH_BASE_URL=http://localhost:3098 npm run capture:launch`)**:
  - Generated 10 PNGs + `manifest.json` in `artifacts/launch-media/` (gitignored; `git status` shows zero binary files):
    - `home-desktop.png` (`2880×1800`, 309,006 B), `home-mobile.png` (`780×1688`, 171,537 B)
    - `exhibits-desktop.png` (`2880×1800`, 328,758 B), `exhibits-mobile.png` (`780×1688`, 151,294 B)
    - `learn-desktop.png` (`2880×1800`, 594,297 B), `learn-mobile.png` (`780×1688`, 180,086 B)
    - `tls-1-3-desktop.png` (`2880×1800`, 309,644 B), `tls-1-3-mobile.png` (`780×1688`, 188,932 B)
    - `museum-3d-desktop.png` (`2880×1800`, 1,577,640 B), `museum-3d-mobile.png` (`780×1688`, 407,980 B)
- **Manual Upload Step for Hosted URLs**:
  - Run `cd web && npm run capture:launch && cd ..`, upload `artifacts/launch-media/*.png` and `manifest.json` to GitHub Release `launch-media-v1` (see `docs/launch-assets.md`), and replace the `[!NOTE]` in `README.md` with the hosted image Markdown block.
- **Verification Gates**:
  - `python3 -m pytest -q`: **963 passed**, 5 pre-existing warnings.
  - `python3 -m pylint methods/`: **10.00/10**.
  - `cd web && npm run lint`: **0 errors**, 13 pre-existing warnings (0 warnings in new script).
  - `cd web && npx tsc --noEmit`: **0 errors**.
  - `cd web && npm test -- --watchAll=false`: **30 suites / 228 tests passed**.
  - `cd web && npx --yes fallow dead-code`: **0 issues**.
  - `Snyk__snyk_code_scan` (`web/scripts/capture-launch-assets.mjs`): **0 High/Medium** (1 Low `javascript/PT` CLI `--out-dir` note, mitigated with `REPO_ROOT` containment check).

## Sprint 4 (`M5 — Launch & Adoption`) — `ARJ-30` Staged Public Launch Plan
- **Branch**: `feat/arj-30`
- **Files Created / Updated**:
  - `docs/launch-plan.md`: Created staged public launch plan containing:
    - Live production smoke-test evidence against `https://cryptography-delta.vercel.app` (`2026-12-04`): `HTTP 200` on `/`, `/exhibits`, `/exhibits/caesar`, `/learn`, `/learn/history-of-secret-writing`, `/protocols/tls-1-3`, `/3d`, `/api/health` (`{"status":"ok"}`), `/sitemap.xml` (49 `<loc>` URLs), and `/robots.txt`, plus verified canonical links and security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Content-Security-Policy`).
    - Human-in-the-loop pre-publishing checklist (CI deploy check, GitHub Release `launch-media-v1` media upload, starter issue seeding, rate-limit readiness, maintainer Q&A window).
    - 3-wave rollout schedule (Wave 1 Soft Launch -> Wave 2 Developer & Education Communities -> Wave 3 Cryptography & History Communities).
    - Community-rule compliance checklist (Show HN, `r/Python`, `r/webdev`, `r/crypto`/`r/cryptography`, Educator/OSS channels).
    - Tailored non-spammy launch copy drafts with explicit ADR-002 educational-only disclaimers and known limitations (non-constant-time `methods/`, deterministic synthetic non-wire-compatible TLS 1.3 payloads, toy-parameter `q = 3329` ML-KEM).
    - Post-launch feedback triage workflow (`P0`–`P3` SLA matrix) and follow-up issue template.
  - `README.md`: Cross-linked `[Staged Public Launch Plan](docs/launch-plan.md)` under `Documentation & Governance`.
- **Verification Gates**:
  - `python3 -m pytest -q`: **963 passed**, 5 pre-existing warnings.
  - `python3 -m pylint methods/`: **10.00/10**.
  - `cd web && npm run lint`: **0 errors**, 13 pre-existing warnings.
  - `cd web && npx tsc --noEmit`: **0 errors**.
  - `cd web && npm test -- --watchAll=false`: **30 suites / 228 tests passed**.
  - `cd web && npx --yes fallow dead-code`: **0 issues**.
  - Relative markdown link check (`docs/launch-plan.md`, `README.md`): **All links verified OK**.
  - `Snyk__snyk_code_scan`: **0 High/Medium** (11 pre-existing Low findings across `web/scripts/capture-launch-assets.mjs`, `methods/modern/tests/test_aead.py`, and `web/api/test_main.py`).
- **Human-in-the-Loop Next Steps**:
  1. Merge `feat/arj-30` PR after review and mark `ARJ-30` Done.
  2. Complete the Pre-Publishing Checklist in `docs/launch-plan.md` (capture & upload `launch-media-v1` screenshots, seed `docs/good-first-issues.md`, re-run pre-wave `curl` check).
  3. Manually publish Wave 1 -> Wave 2 -> Wave 3 posts and triage feedback using the `P0`–`P3` workflow.
