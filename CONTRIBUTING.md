# Contributing to the Cryptography Museum

Thank you for your interest in contributing! Whether you are adding a cipher implementation, improving accessibility, or fixing a bug, this guide covers the repository workflow, architectural invariants, local verification gates, and Pull Request expectations.

- Looking for a first task? Browse **[Good First Issues](docs/good-first-issues.md)**.
- Want to understand how the frontend, FastAPI backend, and Python engine fit together? Read the **[Technical Architecture Guide](docs/architecture.md)**.

---

## Core Architectural Invariants

Every contribution must preserve these four project invariants:

1. **2D-First Accessibility & Bundle Isolation (ADR-001)**:
   - Core routes (`/`, `/exhibits`, `/exhibits/[slug]`, `/learn/**`, `/protocols/tls-1-3`) must render cleanly with WebGL disabled and must **never** import `three` or fetch `.glb` assets.
   - All Three.js / WebGL code belongs strictly under `/3d` (`web/app/3d/` and `web/src/components/museum/`).
2. **Educational-Only Cryptography (ADR-002)**:
   - Implementations in `methods/` must use **only the Python standard library** (see [`STYLE_GUIDE.md`](STYLE_GUIDE.md)). External cryptography libraries (`cryptography`, `pycryptodome`, `pynacl`, etc.) are prohibited.
   - Never represent educational ciphers or synthetic protocol demos as production-safe.
3. **Single Canonical Exhibit Registry**:
   - [`web/src/data/exhibitCatalog.ts`](web/src/data/exhibitCatalog.ts) is the single source of truth for all 25 exhibits (metadata, primary references, learning objectives). Do not duplicate exhibit definitions in components.
4. **Zero Binary Media Commits**:
   - Never commit `.png`, `.jpg`, `.webp`, `.gif`, `.mp4`, or other binary media to git. Use [`docs/launch-assets.md`](docs/launch-assets.md) to capture screenshots locally into `artifacts/launch-media/` (gitignored) and host them via GitHub Release assets or a CDN.

---

## Development Workflow

1. **Fork & Clone** the repository.
2. **Create a feature branch** from `main` (never commit or push directly to `main`):
   ```bash
   git checkout -b feat/your-short-topic
   ```
3. **Install dependencies**:
   ```bash
   python3 -m pip install pytest pylint -r web/requirements.txt
   cd web && npm ci && cd ..
   ```
4. **Make focused, well-tested changes** following the Python and Frontend standards below.
5. **Run all local verification gates** before opening a Pull Request.
6. **Open a Pull Request** targeting `main` with a clear summary of *what* changed, *why*, and *which verification commands passed*.

---

## Local Verification & CI Gates

All Pull Requests are validated against [`.github/workflows/ci.yml`](.github/workflows/ci.yml). Run the relevant gates locally before pushing:

```bash
# 1. Python unit, Known-Answer Test (KAT), and FastAPI backend suites
python3 -m pytest -q
python3 -m pytest web/api/test_main.py -q

# 2. Python static analysis (CI enforces 10.00/10 on methods/)
python3 -m pylint methods/

# 3. Frontend Jest unit tests, TypeScript typecheck, ESLint, and dead-code audit
cd web
npm test -- --watchAll=false
npx tsc --noEmit
npm run lint
npx --yes fallow dead-code

# 4. Next.js production build
npm run build
cd ..

# 5. Playwright E2E suite (starts FastAPI + Next.js and runs all browser specs)
bash scripts/run_e2e.sh

# 6. Consolidated repository diagnostics
python3 scripts/diagnose.py --check
```

---

## Python Standards (`methods/` & `web/api/`)

- Follow [`STYLE_GUIDE.md`](STYLE_GUIDE.md) and **PEP 8** (max line length: `100` characters).
- Use **standard library modules only** in `methods/`.
- Add **type hints** and **docstrings** to all public functions and classes.
- Maintain **`10.00/10` on `python3 -m pylint methods/`**.
- Place new algorithms in the appropriate category and export them in `__init__.py`:
  - `methods/classical/` — Classical ciphers (pre-1900s)
  - `methods/historical/` — Historical machines and methods
  - `methods/modern/` — Modern cryptographic algorithms
- Add `pytest` unit and Known-Answer Tests (KATs) in the corresponding `tests/` directory.

---

## Frontend Standards (`web/`)

- **TypeScript**: Strict mode (`npx tsc --noEmit` must pass with `0` errors).
- **Testing Separation**: Keep Jest unit tests (`src/**/__tests__/`, `app/**/__tests__/`) isolated from Playwright E2E tests (`web/tests/e2e/`).
- **Accessibility**: Maintain semantic landmarks (`<main id="main-content">`), valid heading hierarchy, keyboard navigation, `aria-live` status updates, and `prefers-reduced-motion` support.
- **No Techstack Exposure**: Do not expose internal framework/engine names (e.g., `FastAPI`, `Uvicorn`) in user-facing UI copy.

---

## Pull Request Review Expectations

Before requesting review, confirm:

- [ ] **Scope is focused**: One feature, fix, or starter issue per PR.
- [ ] **Tests added or updated**: New behavior and bug fixes include unit and/or E2E tests.
- [ ] **All CI gates pass**: `pytest`, `pylint methods/` (`10.00/10`), `npm test -- --watchAll=false`, `npx tsc --noEmit`, `npm run lint` (0 errors), `fallow dead-code` (0 issues).
- [ ] **No binary media or secrets**: `git status` contains zero `.png`/`.mp4`/`.pdf` files and zero API keys or credentials.
- [ ] **Docs updated when needed**: Update `README.md`, `docs/`, or docstrings if user-facing behavior or setup commands changed.

---

## Questions & Issue Reporting

- Use the structured templates in [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/) when opening bugs, feature requests, or starter issues.
- For security vulnerabilities, follow [`SECURITY.md`](SECURITY.md) rather than opening a public issue.
