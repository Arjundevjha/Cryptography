# Session Handoff — Cryptography Museum

## Executive Summary
- Completed **Linear Sprint Overhaul** across `P-ARJ-1` (`M1`–`M5`, `ARJ-5`–`ARJ-33`) with sprint/domain/size labels, `blockedBy` dependency links, expanded 9-section issue specs, and the **Orchestrator Ticket-Writing & Review Protocol** in `07 — Sprint Plan & Agent Execution Queue`.
- Completed **Sprint 0 (`M1 — Baseline & Quality Gate`)** on feature branch `sprint-0/m1-baseline-hardening`:
  - **`ARJ-5`** (`Done`): Reviewed and closed baseline audit.
  - **`ARJ-7`** (`Done`): Completed modern cryptographic KAT coverage audit; exact NIST/RFC vector checklist appended to `ARJ-33` (Sprint 1).
  - **`ARJ-8`** (`Done`): Defined canonical exhibit content contract (`exhibitCatalog.ts` + `sceneLayout.ts` + `museumData.ts` adapter) and locked routing decision (`/` = 2D Landing & Catalogue, `/3d` = 3D WebGL Museum).
  - **`ARJ-9`** (`Done`): Documented UI accessibility, mobile `< 1024px`, 3D bundle isolation, and 3D regression smoke-test baseline.
  - **`ARJ-6`** (`In Review`): Reconciled `README.md` exhibit inventory (25 cipher exhibits / 32 total entries) and test badges/tables.
  - **`ARJ-31`** (`In Review`): Installed Next 16 ESLint (`eslint@^9.0.0`, `eslint-config-next@16.2.9`), added `web/eslint.config.mjs`, aligned `@types/three@0.160.0`, added `outputFileTracingExcludes` for `./public/models/**/*`, and removed `body { overflow: hidden; }` from `web/app/globals.css`.
  - **`ARJ-32`** (`In Review`): Added `RequestSizeLimitMiddleware` (64 KiB -> HTTP 413) and `RateLimitMiddleware` (HTTP 429) in `web/api/main.py`, bounded RSA PEM length / modulus `n` (`<= 4096` bits) / exponent `e` (`3..65537`) in `methods/modern/rsa.py`, updated `SECURITY.md` per `ADR-002`, and added `data-testid="educational-disclaimer"` in `WorkbenchPanel.tsx`.

## Active State
- Branch: `sprint-0/m1-baseline-hardening` (PR opened against `main`).
- Total exhibits: **25** cipher exhibits (`MUSEUM_EXHIBITS`), **3** wings, **4** Hall of Fame statues (**32** total entries).
- Verified quality gates:
  - `python3 -m pytest -q`: **941 passed**, 5 warnings
  - `python3 -m pylint methods/`: **10.00/10**
  - `cd web && npm run lint`: **0 errors**, 10 warnings
  - `cd web && npx tsc --noEmit`: **0 errors**
  - `cd web && npm test -- --watchAll=false`: **16 suites, 153 tests passed**
  - `cd web && npx -y fallow dead-code`: **0 issues found**
  - `cd web && npm run build`: **production build succeeded**
  - `Snyk__snyk_code_scan`: **0 issues** in `methods/modern/rsa.py` and `WorkbenchPanel.tsx`; 0 new issues in `web/api/`

## Next Steps (Sprint 1 — `M2`)
1. Review and merge Sprint 0 PR (`ARJ-6`, `ARJ-31`, `ARJ-32` -> `Done`).
2. Start **`ARJ-11`** (Canonical exhibit catalogue data adapter) and **`ARJ-33`** (Official NIST/RFC KAT vectors for AES, AES-CTR, AES-GCM, ECC P-256) in parallel.
3. Follow with **`ARJ-10`** (`/` 2D landing + `/3d` move), **`ARJ-12`** (searchable/filterable catalogue), **`ARJ-13`** (exhibit detail template), **`ARJ-14`** (first 8 priority exhibit pages), **`ARJ-15`** (sitemap + no-WebGL smoke tests), and **`ARJ-16`** (responsive/a11y QA).
