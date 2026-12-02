# Session Handoff — Cryptography Museum

## Executive Summary
- Completed **Sprint 0 (`M1 — Baseline & Quality Gate`)** (`ARJ-5`–`ARJ-9`, `ARJ-31`, `ARJ-32`, merged via PR #439).
- Implemented **Sprint 1 (`M2 — 2D Museum & Exhibit Catalogue`)** across **5 stacked/parallel feature branches** (`ARJ-33`, `ARJ-11`, `ARJ-10`, `ARJ-12`, `ARJ-13`, `ARJ-14`, `ARJ-15`, `ARJ-16` -> `In Review`):
  - **Wave 1A (`ARJ-33`, branch `feat/arj-33-nist-rfc-kats`)**: Added `ctr_crypt_bytes` in `methods/modern/aes.py` and official NIST FIPS 197, SP 800-38A (CTR/CBC), SP 800-38D (GCM + 1-bit tamper), RFC 6979 App. A.2.5 (P-256 `(r, s)`), RFC 5903 Sec 8.1 (ECDH), RFC 4231 (HMAC-SHA256), and RFC 5869 App. A.2/A.3 (HKDF-SHA256) KAT vectors.
  - **Wave 1B (`ARJ-11`, branch `feat/arj-11-canonical-exhibit-catalog`)**: Created `web/src/data/exhibitCatalog.ts` (zero `three` imports), `web/src/components/museum/sceneLayout.ts`, refactored `museumData.ts` as adapter, and removed stale `DEFAULT_CHALLENGES` from `PassportChallengeView.tsx`.
  - **Wave 2 (`ARJ-10`, `ARJ-12`, branch `feat/arj-10-12-2d-homepage-catalogue`)**: Moved 3D museum to `/3d` (with `?exhibit=<slug>` deep-link support), built accessible 2D homepage at `/`, `SiteHeader.tsx`, `SiteFooter.tsx`, `catalogFilter.ts`, and searchable/filterable catalogue at `/exhibits`. Updated 7 existing 3D E2E specs to `/3d`.
  - **Wave 3 (`ARJ-13`, `ARJ-14`, branch `feat/arj-13-14-exhibit-detail-pages`)**: Built reusable `/exhibits/[slug]` detail template (`page.tsx`, `not-found.tsx`), populated & sourced the first 8 priority exhibits (`caesar`, `vigenere`, `enigma`, `lorenz`, `diffie-hellman`, `rsa`, `aes`, `sha256`), and created follow-up issue **`ARJ-34`** for the remaining 17 exhibits.
  - **Wave 4 (`ARJ-15`, `ARJ-16`, branch `feat/arj-15-16-metadata-sitemap-a11y-qa`)**: Added `web/app/sitemap.ts`, `web/app/robots.ts`, `metadataBase` + title template in `web/app/layout.tsx`, removed passive `tabIndex={0}` from `ApiStatusDot.tsx`, fixed mobile header overflow in `SiteHeader.tsx`, and added `museum-2d-smoke.spec.ts` & `museum-2d-a11y.spec.ts`.

## Active State & Branches
- Branches pushed to `origin` (ready to open/merge PRs on GitHub; local `gh pr create` failed with `x509: "api.github.com" certificate is not trusted`):
  1. `feat/arj-33-nist-rfc-kats` (base: `main`)
  2. `feat/arj-11-canonical-exhibit-catalog` (base: `main`)
  3. `feat/arj-10-12-2d-homepage-catalogue` (base: `feat/arj-11-canonical-exhibit-catalog`)
  4. `feat/arj-13-14-exhibit-detail-pages` (base: `feat/arj-10-12-2d-homepage-catalogue`)
  5. `feat/arj-15-16-metadata-sitemap-a11y-qa` (base: `feat/arj-13-14-exhibit-detail-pages`)
- Verified quality gates:
  - `python3 -m pytest -q` (on `feat/arj-33-nist-rfc-kats`): **963 passed**, 5 warnings (`941 passed` on Wave 4 branch before merging `ARJ-33`)
  - `python3 -m pylint methods/`: **10.00/10**
  - `cd web && npm test -- --watchAll=false`: **22 suites passed**
  - `cd web && npx tsc --noEmit`: **0 errors**
  - `cd web && npm run lint`: **0 errors**, 13 warnings
  - `cd web && npx -y fallow dead-code`: **0 issues**
  - Playwright E2E (`museum-2d-smoke.spec.ts` + `museum-2d-a11y.spec.ts`): **22/22 passed** (WebGL disabled on 2D routes, 0 `.glb` requests, 0 overflow at 375/390/768/1280, valid heading hierarchy, skip-link activation, keyboard search/filter/reset, reduced-motion `scrollBehavior === 'auto'`)
  - `Snyk__snyk_code_scan`: **0 issues** across all scanned new/modified files
  - Note: `npm run build` failed locally only because `next/font/google` could not reach `fonts.googleapis.com` in this offline/TLS-restricted environment.

## Next Steps (Sprint 2 — `M3 — Guided Learning Paths`)
1. Open/review/merge the 5 M2 PRs on GitHub and move `ARJ-10`–`ARJ-16` and `ARJ-33` to `Done`.
2. Start **M3 (`ARJ-17`–`ARJ-21`)**: Design and implement the 3 guided learning-path curricula, step navigation, local progress persistence, formative knowledge checks, and end-to-end learning QA.
3. Track **`ARJ-34`** (remaining 17 exhibits' primary reference sourcing) in parallel or alongside M3.
