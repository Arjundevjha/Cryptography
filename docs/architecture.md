# Technical Architecture Guide

This document describes the runtime architecture, canonical data contracts, 2D/3D progressive enhancement boundaries, cryptographic engine layout, and security controls of the **Cryptography Museum**.

> [!IMPORTANT]
> **Educational Cryptography Boundary (ADR-002)**: All cryptographic primitives in [`methods/`](../methods/), interactive attack labs, and the [`/protocols/tls-1-3`](../web/app/protocols/tls-1-3/page.tsx) walkthrough are strictly for education and demonstration. They are not constant-time, not audited for production, and must never be used to protect real data.

---

## 1. System Topology & Deployment Routing

The application pairs a **Next.js App Router** frontend (`web/app/`, `web/src/`) with a **FastAPI** backend (`web/api/`) backed by the zero-dependency Python engine (`methods/`).

```mermaid
flowchart TD
    subgraph Browser["Browser Client"]
        Routes2D["2D Routes (/, /exhibits, /learn, /protocols/tls-1-3)\nZero Three.js / Zero .glb"]
        Route3D["3D Route (/3d)\nDynamic Three.js + WebGL"]
        Storage["localStorage\nPassport & Learning Progress"]
    end

    subgraph NextJS["Next.js App Router (web/app/)"]
        Pages["Server Components & Static/SSG Pages"]
        HealthAPI["GET /api/health (web/app/api/health/route.ts)"]
        Rewrites["next.config.js Rewrites (/api/:path*)"]
    end

    subgraph Backend["FastAPI Microservice (web/api/main.py)"]
        Middleware["Security Headers -> CORSMiddleware -> VercelPathMiddleware -> RateLimitMiddleware -> RequestSizeLimitMiddleware"]
        Routers["Routers: classical, historical, modern, cryptanalysis"]
    end

    subgraph Engine["Pure Python Stdlib Engine (methods/)"]
        Classical["methods/classical/"]
        Historical["methods/historical/"]
        Modern["methods/modern/"]
    end

    Routes2D --> Pages
    Route3D --> Pages
    Routes2D --> Storage
    Route3D --> Storage
    Pages --> Rewrites
    Pages --> HealthAPI
    Rewrites -->|"Local: http://localhost:8000/api/*\nVercel: /api/main/api/*"| Middleware
    HealthAPI -->|"BACKEND_URL or https://$VERCEL_URL/api/main"| Middleware
    Middleware --> Routers
    Routers --> Classical
    Routers --> Historical
    Routers --> Modern
```

### Local vs. Vercel Serverless Rewrite Architecture

1. **Rewrite Proxy (`web/next.config.js`)**:
   - Detects Vercel via `process.env.VERCEL === '1'`.
   - Rewrites `/api/:path*` to `${backendUrl}/api/:path*`, where `backendUrl` resolves to `process.env.BACKEND_URL`, or `/api/main` on Vercel, or `http://localhost:8000` in local development.
2. **SSRF-Safe Health Route (`web/app/api/health/route.ts`)**:
   - Resolves the backend target using `process.env.BACKEND_URL` or `https://${process.env.VERCEL_URL}/api/main` (falling back to `http://localhost:8000`). It never reads client-supplied `Host` headers.
3. **FastAPI Path Normalization (`web/api/main.py`)**:
   - `VercelPathMiddleware` strips the `/api/main` prefix from incoming ASGI `scope["path"]` and `scope["raw_path"]` when invoked as a Vercel Python serverless function.
   - `sys.path.insert` injects `web/` and the repository root so `methods.*` imports resolve in any serverless working directory.
4. **Serverless Bundle Hygiene (`web/next.config.js` & `web/vercel.json`)**:
   - `outputFileTracingExcludes: { '*': ['./public/models/**/*'] }` prevents large `.glb` 3D bust assets (`web/public/models/`) from bloating serverless function bundles.
   - `web/vercel.json` sets `"git": { "deploymentEnabled": false }` so production deployments are gated by CI (`.github/workflows/ci.yml` `deploy` job) rather than unverified git pushes.

---

## 2. Route Architecture & 2D/3D Bundle Isolation (ADR-001)

In accordance with **ADR-001 (Canonical Content & Progressive Enhancement)**, 3D WebGL is an optional enhancement rather than a gatekeeper for educational content:

| Route | Source File | Rendering | 3D / WebGL Loaded? |
| :--- | :--- | :--- | :--- |
| `/` | [`web/app/page.tsx`](../web/app/page.tsx) | Server Component | No (`0` `three` imports, `0` `.glb` requests) |
| `/exhibits` | [`web/app/exhibits/page.tsx`](../web/app/exhibits/page.tsx) | Server Component + Client filter | No |
| `/exhibits/[slug]` | [`web/app/exhibits/[slug]/page.tsx`](../web/app/exhibits/[slug]/page.tsx) | Static / SSG + Workbench client island | No |
| `/learn` | [`web/app/learn/page.tsx`](../web/app/learn/page.tsx) | Server Component + Client progress badges | No |
| `/learn/[pathSlug]` | [`web/app/learn/[pathSlug]/page.tsx`](../web/app/learn/[pathSlug]/page.tsx) | Static / SSG + Client overview | No |
| `/learn/[pathSlug]/[stepSlug]` | [`web/app/learn/[pathSlug]/[stepSlug]/page.tsx`](../web/app/learn/[pathSlug]/[stepSlug]/page.tsx) | Static / SSG + Knowledge check client | No |
| `/protocols/tls-1-3` | [`web/app/protocols/tls-1-3/page.tsx`](../web/app/protocols/tls-1-3/page.tsx) | Server Component + Interactive timeline/key-schedule | No |
| `/3d` | [`web/app/3d/page.tsx`](../web/app/3d/page.tsx) | Client (`next/dynamic` with `ssr: false`) | **Yes** (`MuseumCanvas` + Three.js + `.glb` busts) |
| `/api/health` | [`web/app/api/health/route.ts`](../web/app/api/health/route.ts) | Route Handler | No |
| `/sitemap.xml` | [`web/app/sitemap.ts`](../web/app/sitemap.ts) | Metadata Route | No |
| `/robots.txt` | [`web/app/robots.ts`](../web/app/robots.ts) | Metadata Route | No |

### Compatibility Adapter (`museumData.ts`)

The 3D scene consumes [`web/src/components/museum/museumData.ts`](../web/src/components/museum/museumData.ts), which merges canonical exhibit, wing, and statue metadata from [`web/src/data/exhibitCatalog.ts`](../web/src/data/exhibitCatalog.ts) with 3D spatial coordinates from [`web/src/components/museum/sceneLayout.ts`](../web/src/components/museum/sceneLayout.ts). This guarantees that 2D pages and 3D pedestals share a single source of truth without importing Three.js into 2D bundles.

---

## 3. Canonical Data Contracts (`web/src/data/`)

### `exhibitCatalog.ts`
- Defines `ExhibitCatalogEntry`, `EXHIBIT_CATALOG` (**25 exhibits**, all with `contentStatus: 'sourced'`), `WING_CATALOG` (3 wings: Classical, Historical, Modern), and `STATUE_CATALOG` (4 pioneers: Al-Kindi, Alan Turing, Claude Shannon, Diffie & Hellman with Ralph Merkle).
- Every entry enforces `educationalOnly: true`, a `disclaimer`, `learningObjectives`, structured `explanation` sections, `strengths`, `limitations`, `modernSecurityStatus`, `endpoint` paths, `defaultParams`, and primary `references` with `accessedAt` verification dates.

### `learningPaths.ts` & Client Progress (`learningProgress.ts`)
- Defines `LearningPath`, `LearningStep`, `KnowledgeCheckItem`, and `LEARNING_PATHS`:
  1. `history-of-secret-writing`
  2. `mathematics-behind-cryptography`
  3. `modern-cryptographic-engineering`
- Across all 3 paths there are **16 ordered steps**, each linked to a canonical `exhibitId` in `EXHIBIT_CATALOG`, with a worked example and an objective-aligned knowledge check.
- Learner progress is persisted strictly client-side in [`web/src/lib/learningProgress.ts`](../web/src/lib/learningProgress.ts) under `localStorage` key `cryptography-museum-learning-progress-v1`, isolated from the 3D Museum Passport key (`cryptography-museum-passport-v1`).

### `tls13Walkthrough.ts`
- Grounded in **RFC 8446** with 5 live-verified normative references (`RFC 8446`, `RFC 5869`, `NIST SP 800-56C Rev. 2`, `NIST SP 800-38D`, `IANA TLS Parameters`).
- Exports:
  - `TLS13_STAGES`: 7 ordered stages covering the Full 1-RTT Handshake (`ClientHello` through `Application Traffic`) plus an `End-to-End Summary` exhibit-mapping stage.
  - `TLS13_KEY_SCHEDULE`: 5 HKDF key-schedule nodes (`Early Secret`, `Handshake Secret`, `Handshake Traffic Secrets`, `Master Secret`, `Application Traffic Keys & Per-Record IV`).
  - `TLS13_GLOSSARY`: 7 core terms with RFC section citations and canonical exhibit links.
  - `TLS13_REFERENCES`: 5 normative references with `accessedAt` dates.
  - `validateTls13Walkthrough()`: schema and referential-integrity validator verifying all `relatedExhibitIds` resolve to `EXHIBIT_CATALOG`.
- All handshake payloads and key-schedule hex strings are **deterministic synthetic examples** explicitly labeled as illustrative and not wire-compatible.

---

## 4. Python Cryptography Engine (`methods/`)

All algorithms under [`methods/`](../methods/) adhere to [`STYLE_GUIDE.md`](../STYLE_GUIDE.md):
- **Zero External Cryptography Dependencies**: Only Python standard library modules (e.g., `secrets`, `struct`, `math`, `hmac` for constant-time comparison) are permitted — no third-party cryptography packages.
- **Static Quality Gate**: `python3 -m pylint methods/` is enforced at **10.00/10** in CI.
- **Package Structure**:
  - [`methods/classical/`](../methods/classical/): `caesar.py`, `affine.py`, `vigenere.py`, `playfair.py`, `substitution.py`, `cryptanalysis.py`.
  - [`methods/historical/`](../methods/historical/): `scytale.py`, `polybius.py`, `adfgvx.py`, `jefferson_disk.py`, `cryptanalysis.py`, plus `enigma/` and `lorenz/` subpackages.
  - [`methods/modern/`](../methods/modern/): `aes.py`, `aead.py`, `symmetric.py`, `rsa.py`, `keypair.py`, `ecc.py`, `digital_signatures.py`, `hash_functions.py`, `hash_signatures.py`, `kdf.py`, `secret_sharing.py`, `stream_ciphers.py`, `contemporary.py`, `cryptanalysis.py`, `helpers.py`.
- **Verification**: Algorithms are tested with standard Known-Answer Test (KAT) vectors from NIST/RFC specifications alongside boundary, invalid-input, and tampering/authentication-failure tests.

---

## 5. Security Controls & Middleware

### FastAPI Backend (`web/api/main.py`)
Requests traverse the ASGI middleware stack in outermost-to-innermost order before reaching [`web/api/routers/`](../web/api/routers/):
1. **Security Headers Middleware**: Sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Content-Security-Policy`, and `X-Permitted-Cross-Domain-Policies: none`.
2. **`CORSMiddleware`**: Validates `CORS_ALLOWED_ORIGINS` strictly (rejecting wildcards, invalid ports, and non-HTTP/HTTPS schemes).
3. **`VercelPathMiddleware`**: Normalizes `/api/main` prefixes in Vercel deployments.
4. **`RateLimitMiddleware`**: Sliding-window per-IP rate limiter (`API_RATE_LIMIT_MAX=120` requests per `API_RATE_LIMIT_WINDOW=60` seconds, returning HTTP `429`; bypassable in local parallel E2E runs via `DISABLE_RATE_LIMIT=1`).
5. **`RequestSizeLimitMiddleware`**: Enforces a 64 KiB (`65536` bytes) request body limit via both `Content-Length` and streamed chunk accounting (returning HTTP `413`).
6. **Input Validation**: Pydantic schemas bound input text lengths (e.g., `max_length=500` on `CipherInput`) and return HTTP `400` on limit violations to prevent CPU exhaustion.

### Next.js Headers (`web/next.config.js`)
Every Next.js response includes `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and a strict `Content-Security-Policy`.

---

## 6. Continuous Integration Pipeline (`.github/workflows/ci.yml`)

Pull requests and pushes to `main` run the following CI gates on `ubuntu-24.04`:
- **`backend-test`**: `pytest -q` and `python3 -m pytest web/api/test_main.py -q` across Python `3.11` and `3.12`.
- **`frontend-test-and-build`**: `npm ci`, `npm test -- --silent` (Jest), and `npx next build` on Node `22`.
- **`e2e-test`**: 4-shard Playwright Chromium suite via `bash scripts/run_e2e.sh --shard=<n>/4`.
- **`python-lint`**: `python -m pylint methods/` (must score `10.00/10`).
- **`dead-code`**: `npx --yes fallow dead-code` in `web/`.
- **`diagnostics`**: `python3 scripts/diagnose.py --check`.
- **`deploy`**: Triggers the Vercel production deploy hook on `main` only after `backend-test`, `frontend-test-and-build`, and `e2e-test` succeed.
