# Staged Public Launch Plan — Cryptography Museum

This document defines the staged public rollout plan, verified production smoke-test evidence, community-rule compliance checklist, human-in-the-loop launch copy drafts, and post-launch feedback triage workflow for the **Cryptography Museum** (`https://cryptography-delta.vercel.app`).

> [!CAUTION]
> **Educational-Only Cryptography (ADR-002)**: All cryptographic algorithms in [`methods/`](../methods/), interactive cipher workbenches, synthetic attack labs, and the [`/protocols/tls-1-3`](https://cryptography-delta.vercel.app/protocols/tls-1-3) walkthrough are **strictly for educational demonstration**. They are **not** constant-time, **not** audited for production, and **must never** be used to protect real data or production systems.
>
> **Human-in-the-Loop Publishing**: External community posts must **never** be automated. The maintainer reviews, customizes, and publishes each post manually in accordance with each community's rules.

---

## 1. Verified Production Deployment Smoke-Test Evidence

Verified live against **`https://cryptography-delta.vercel.app`** on **`2026-12-04`**:

### Core Routes, Metadata & Health Check

| Endpoint | HTTP Status | Content-Type | Size | Canonical `<link>` / Output |
| :--- | :---: | :--- | ---: | :--- |
| `/` | `200` | `text/html; charset=utf-8` | `57,673 B` | `https://cryptography-delta.vercel.app` |
| `/exhibits` | `200` | `text/html; charset=utf-8` | `110,079 B` | `https://cryptography-delta.vercel.app/exhibits` |
| `/exhibits/caesar` | `200` | `text/html; charset=utf-8` | `74,892 B` | `https://cryptography-delta.vercel.app/exhibits/caesar` |
| `/learn` | `200` | `text/html; charset=utf-8` | `60,057 B` | `https://cryptography-delta.vercel.app/learn` |
| `/learn/history-of-secret-writing` | `200` | `text/html; charset=utf-8` | `64,684 B` | `https://cryptography-delta.vercel.app/learn/history-of-secret-writing` |
| `/protocols/tls-1-3` | `200` | `text/html; charset=utf-8` | `163,962 B` | `https://cryptography-delta.vercel.app/protocols/tls-1-3` |
| `/3d` | `200` | `text/html; charset=utf-8` | `9,262 B` | `https://cryptography-delta.vercel.app/3d` |
| `/api/health` | `200` | `application/json` | `15 B` | `{"status":"ok"}` |
| `/sitemap.xml` | `200` | `application/xml` | `7,321 B` | **49 `<loc>` URLs** (5 static + 25 exhibits + 3 paths + 16 steps) |
| `/robots.txt` | `200` | `text/plain; charset=utf-8` | `99 B` | `Allow: /`, `Disallow: /api/`, `Sitemap: https://cryptography-delta.vercel.app/sitemap.xml` |

### Verified Security Headers (`GET /`)

- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://vitals.vercel-insights.com http://localhost:8000 http://127.0.0.1:8000;`

### Pre-Wave Re-Verification Command

Run this shell check before each rollout wave (uses `route` rather than `path` for `zsh` compatibility):

```bash
for route in "/" "/exhibits" "/exhibits/caesar" "/learn" "/learn/history-of-secret-writing" "/protocols/tls-1-3" "/3d" "/api/health" "/sitemap.xml" "/robots.txt"; do
  code=$(curl -sS -o /dev/null -w "%{http_code} %{content_type} %{size_download}" --max-time 15 "https://cryptography-delta.vercel.app${route}")
  echo "$route => $code"
done
curl -sS --max-time 15 "https://cryptography-delta.vercel.app/api/health"; echo
```

---

## 2. Human-in-the-Loop Pre-Publishing Checklist

Complete these manual checks before publishing Wave 1:

- [ ] **CI & Production Deploy**: Confirm `.github/workflows/ci.yml` (`deploy` job) is green on `main` and re-run the pre-wave `curl` smoke check above.
- [ ] **Launch Media Hosting**: Generate screenshots locally (`cd web && npm run capture:launch && cd ..`), upload `artifacts/launch-media/*.png` and `manifest.json` to GitHub Release `launch-media-v1` per [`docs/launch-assets.md`](launch-assets.md), and replace the `[!NOTE]` placeholder in [`README.md`](../README.md) with the hosted image block.
- [ ] **Starter Issues Seeded**: Create the 7 starter issues in GitHub from [`docs/good-first-issues.md`](good-first-issues.md) so new contributors have actionable entry points.
- [ ] **Rate-Limit & Runtime Log Readiness**: Confirm Vercel runtime logs are clean and note the FastAPI per-IP rate limit (`120 req/60s` per IP in [`web/api/main.py`](../web/api/main.py)) in case Wave 2 traffic spikes.
- [ ] **Maintainer Availability**: Block 2–3 hours after each Wave 2/3 post to answer technical questions, verify edge-case reports, and triage feedback.

---

## 3. Staged Public Rollout Schedule

| Wave | Window | Target Channels | Primary Goal | Exit Gate to Next Wave |
| :--- | :--- | :--- | :--- | :--- |
| **Wave 1: Soft Launch** | Days 1–2 | Direct peers, local CS/dev study groups, GitHub Release (`launch-media-v1`) | Validate real-world mobile/desktop UX, `/api/health` latency, and workbench roundtrips under light traffic | Zero `P0`/`P1` bugs open; Vercel error rate nominal |
| **Wave 2: Developer & Education Communities** | Days 3–5 | Show HN, `r/Python`, `r/webdev` (Showoff Saturday), CS educator & OSS contributor channels | Gather feedback on `ADR-001` 2D/3D isolation, pure-stdlib Python engine, and `/learn` curricula | All Wave 2 comments answered; any `P1` accuracy/UX issues triaged |
| **Wave 3: Cryptography & History Communities** | Days 6–10 | `r/crypto` / `r/cryptography`, history-of-computing forums | Invite peer review of historical sourcing, NIST/RFC KAT coverage, and RFC 8446 TLS 1.3 pedagogical clarity | Post-launch triage backlog groomed into GitHub issues |

---

## 4. Community-Rule Compliance Checklist

Verify every item before submitting a post to an external community:

- [ ] **Working Live URL (No Signup Wall)**: Every post links directly to `https://cryptography-delta.vercel.app` (no login, paywall, or WebGL gate).
- [ ] **Honest ADR-002 Disclaimer Included**: Every post explicitly states that `methods/` and `/protocols/tls-1-3` are educational demonstrations only — not constant-time, not audited, and not for production use.
- [ ] **Known Limitations Disclosed**: Mention that `/protocols/tls-1-3` uses deterministic synthetic payloads (`not wire-compatible`) and that `methods/modern/contemporary.py` ML-KEM uses educational toy parameters (`q = 3329`), not full FIPS 203.
- [ ] **No Clickbait or Hype**: Use descriptive, technical titles without superlatives ("best", "unbreakable", "production-ready").
- [ ] **Respect Subreddit / Forum Rules**:
  - **Hacker News (Show HN)**: Prefix title with `Show HN:`, link directly to the live app or repo (not a blog landing page), and post a concise top-level technical comment covering architecture, trade-offs, and limitations.
  - **`r/Python`**: Focus on the zero-external-dependency stdlib implementation (`methods/`), NIST/RFC Known-Answer Tests, and `10.00/10` `pylint` gate; follow self-promotion ratio guidelines.
  - **`r/webdev`**: Post only on **Showoff Saturday** (or per current sidebar rules); highlight Next.js App Router + FastAPI serverless rewrites and 2D/3D bundle isolation (`ADR-001`).
  - **`r/crypto` / `r/cryptography`**: Emphasize educational scope, primary-source citations, attack labs (nonce reuse, CBC bit-flipping, length extension), and invite technical accuracy feedback.
  - **Educator & OSS Channels**: Highlight the 3 guided learning paths (16 steps), local-only `localStorage` progress (no tracking/accounts), and [`docs/good-first-issues.md`](good-first-issues.md).
- [ ] **Single-Submission Discipline**: Never cross-post simultaneously across multiple subreddits/forums in the same hour; stagger per the 3-wave schedule above.

---

## 5. Tailored Non-Spammy Launch Copy Drafts

> [!NOTE]
> Review and adjust each draft before posting. Keep all ADR-002 educational disclaimers intact.

### Draft 1 — Show HN (Wave 2)

**Title:**
`Show HN: Cryptography Museum – 25 interactive ciphers, RFC 8446 TLS 1.3 walkthrough, and pure-stdlib Python engine`

**Body / Top-Level Comment:**
```text
Hi HN,

I built Cryptography Museum (https://cryptography-delta.vercel.app), an open-source educational platform that pairs a 2D-first Next.js web app with a zero-dependency Python standard-library cryptography engine (https://github.com/Arjundevjha/Cryptography).

What is included:
- 25 sourced exhibits (Classical, Historical, Modern) at /exhibits with live encrypt/decrypt workbenches and synthetic cryptanalysis labs (e.g., frequency analysis, CBC padding/bit-flipping, AES-GCM nonce reuse, SHA-256 length extension).
- 3 guided learning paths (16 steps) at /learn with worked examples, knowledge checks, and local-only browser progress (no accounts or server-side tracking).
- An RFC 8446 TLS 1.3 walkthrough at /protocols/tls-1-3 covering the 7-stage Full 1-RTT handshake, 5-node HKDF key-schedule ladder, and role separation.
- An optional Three.js 3D museum at /3d (dynamically loaded only on /3d so all 2D routes load zero WebGL or .glb assets).

Technical notes & limitations:
- Strictly educational (ADR-002): None of the cipher implementations in methods/ are constant-time or audited. Do not use them for real data or production systems.
- The TLS 1.3 walkthrough uses deterministic synthetic payloads labeled "not wire-compatible" to illustrate structure without implying a live TLS stack.
- The Post-Quantum ML-KEM exhibit uses educational toy parameters (q = 3329) to demonstrate Module-LWE mechanics rather than full FIPS 203.

I would love feedback on the pedagogical clarity of the TLS 1.3 key schedule, the 2D/3D progressive enhancement split, and any historical or technical inaccuracies you spot.
```

---

### Draft 2 — Reddit `r/Python` & `r/webdev` (Wave 2)

**Title (`r/Python`):**
`I built an educational Cryptography Museum with a zero-dependency Python stdlib cipher engine + Next.js frontend`

**Title (`r/webdev` — Showoff Saturday):**
`[Showoff Saturday] Cryptography Museum: 2D-first Next.js + FastAPI interactive museum with optional Three.js 3D gallery`

**Body:**
```text
Live app: https://cryptography-delta.vercel.app
Source: https://github.com/Arjundevjha/Cryptography

I wanted a hands-on way to explore how classical, historical (Enigma, Lorenz SZ42), and modern ciphers work under the hood without hiding the math behind opaque C extensions.

Architecture highlights:
- Pure Python stdlib engine (`methods/`): 25 modules implemented using only the Python standard library, tested against NIST/RFC Known-Answer Test vectors (963 pytest tests, 10.00/10 pylint).
- 2D-first Next.js frontend (`ADR-001`): All exhibits (`/exhibits`), learning paths (`/learn`), and the RFC 8446 TLS 1.3 walkthrough (`/protocols/tls-1-3`) render as accessible HTML with zero Three.js or `.glb` downloads.
- Optional 3D gallery (`/3d`): Dynamically loads Three.js with radial wings, WASD/OrbitControls, and a 2D floorplan map (`[M]`).
- FastAPI serverless proxy: Rewrites `/api/*` to FastAPI with per-IP rate limiting (120 req/60s), 64 KiB body caps, and strict security headers.

Important disclaimer: Everything in `methods/` and the interactive labs is strictly for educational demonstration. Implementations are not constant-time and must not be used in production.

Happy to answer questions on the Python stdlib implementations, Next.js/FastAPI Vercel rewrite setup, or how the 2D/3D bundle isolation is enforced.
```

---

### Draft 3 — Reddit `r/crypto` / `r/cryptography` (Wave 3)

**Title:**
`Cryptography Museum: 25 primary-sourced exhibits, synthetic attack labs, and an RFC 8446 TLS 1.3 walkthrough (educational)`

**Body:**
```text
Live app: https://cryptography-delta.vercel.app
Source: https://github.com/Arjundevjha/Cryptography

I put together an open-source educational cryptography museum and would appreciate peer review on technical accuracy and sourcing.

What it covers:
- 25 exhibits (`/exhibits`) spanning Classical (Caesar, Vigenère, Playfair), Historical (Enigma, Lorenz SZ42, ADFGVX, Jefferson Wheel), and Modern primitives (DH, RSA, ECC secp256r1, Schnorr ZKP, AES-GCM, ChaCha20, HKDF, Lamport-Merkle, and toy-parameter ML-KEM). Each entry includes primary references, strengths, and known weaknesses.
- Synthetic failure-mode labs demonstrating why primitives break when misused (e.g., AES-GCM nonce reuse, unauthenticated CBC bit-flipping, SHA-256 length extension, ECDSA nonce reuse).
- RFC 8446 TLS 1.3 walkthrough (`/protocols/tls-1-3`) tracing the 7-stage Full 1-RTT handshake and HKDF-Extract / Derive-Secret / HKDF-Expand-Label key schedule, with explicit role separation between key establishment, derivation, authentication, transcript integrity, and AEAD record protection.

Caveats (ADR-002):
- All code in `methods/` is pure Python stdlib for readability and is NOT constant-time or production-safe.
- TLS 1.3 handshake payloads and key-schedule hex values are deterministic synthetic examples labeled "not wire-compatible".

If you notice any imprecise terminology, missing primary citations, or subtle pitfalls in the explanations, please open an issue or reply here.
```

---

### Draft 4 — CS Educators & Open-Source Contributors (Wave 2)

**Title:**
`Open-source interactive Cryptography Museum: 3 guided learning paths, zero-login browser progress, and starter contributor issues`

**Body:**
```text
If you teach computer security, discrete math, or applied cryptography—or are looking for a well-scoped open-source project—check out Cryptography Museum:
- Live site: https://cryptography-delta.vercel.app
- Guided Learning Paths: https://cryptography-delta.vercel.app/learn
- TLS 1.3 Walkthrough: https://cryptography-delta.vercel.app/protocols/tls-1-3
- Starter Issues: https://github.com/Arjundevjha/Cryptography/blob/main/docs/good-first-issues.md

Designed for classroom and self-study accessibility:
- Works without WebGL, user accounts, or cookies (learning progress is stored locally in `localStorage` and can be reset anytime).
- Three structured curricula (16 steps total): History of Secret Writing, Mathematics Behind Cryptography, and Modern Cryptographic Engineering, each with worked examples and immediate-feedback knowledge checks.
- Strictly educational (ADR-002): implementations are non-constant-time Python stdlib modules meant for inspection, not production deployment.

For contributors, `docs/good-first-issues.md` lists 7 scoped starter tasks with file pointers, acceptance criteria, and verification commands.
```

---

## 6. Post-Launch Feedback Triage Workflow & Follow-Up Issue Template

### Severity & Response SLA Matrix

| Severity | Scope | Target Triage SLA | Routing & Action |
| :--- | :--- | :--- | :--- |
| **P0 — Critical** | Production outage (`/api/health` failing, 5xx spike), XSS/SSRF/CSP regression, or accidental secret exposure | Immediate (`< 4 hours`) | Follow [`SECURITY.md`](../SECURITY.md) for security reports; hotfix via PR + re-run full CI & production smoke test |
| **P1 — High** | Cryptographic or historical inaccuracy, broken NIST/RFC KAT, misleading non-educational claim, or broken core route | `24 hours` | Verify claim against primary RFC/NIST source first; file via [`.github/ISSUE_TEMPLATE/bug_report.yml`](../.github/ISSUE_TEMPLATE/bug_report.yml) & sync to Linear |
| **P2 — Medium** | Mobile layout overflow, keyboard/screen-reader accessibility friction, slow cold starts, or rate-limit tuning | `3–5 days` | Reproduce in Playwright/Jest; file bug report and schedule in next maintenance batch |
| **P3 — Enhancement** | New exhibit requests, additional learning path steps, UI polish, or documentation improvements | `1–2 weeks` | File via [`.github/ISSUE_TEMPLATE/feature_request.yml`](../.github/ISSUE_TEMPLATE/feature_request.yml) or [`.github/ISSUE_TEMPLATE/good_first_issue.yml`](../.github/ISSUE_TEMPLATE/good_first_issue.yml) |

### Post-Launch Feedback Follow-Up Issue Template

Copy this template when converting community comments (HN, Reddit, educator feedback) into tracked GitHub/Linear issues:

```markdown
### Feedback Source & Context
- **Channel / Wave:** [e.g., Wave 2 — Show HN / r/Python / r/crypto / Educator]
- **Permalink:** [URL to comment or thread]
- **Severity:** [P0 | P1 | P2 | P3]
- **Affected Route / Module:** [e.g., `/protocols/tls-1-3`, `methods/modern/aead.py`, `web/src/data/exhibitCatalog.ts`]

### Verbatim Summary of Feedback
> Paste the user's observation, question, or bug report here.

### Verification & Triage Notes
- [ ] Reproduced locally or verified against live deployment (`https://cryptography-delta.vercel.app`)
- [ ] Checked against primary reference (RFC / NIST SP / academic source) if technical/historical
- [ ] Confirmed compliance with `ADR-001` (2D-first, zero Three.js on 2D routes) and `ADR-002` (educational-only framing)

### Proposed Resolution & Acceptance Criteria
- [ ] Specific code, copy, or test change required
- [ ] Regression test added (`pytest`, `jest`, or Playwright E2E)
- [ ] Verification gates pass (`pytest`, `pylint`, `npm run lint`, `npx tsc --noEmit`, `npm test`, `fallow`)
```
