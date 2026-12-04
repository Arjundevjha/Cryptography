# Good First Issues & Contributor Starter Backlog

Welcome! This curated list contains **7 well-scoped starter issues** for new contributors to the **Cryptography Museum**. Each issue includes concrete file pointers, acceptance criteria, and exact verification commands.

> [!NOTE]
> Before starting work, read [`CONTRIBUTING.md`](../CONTRIBUTING.md) and [`STYLE_GUIDE.md`](../STYLE_GUIDE.md). Remember **ADR-001** (no `three` imports on 2D routes) and **ADR-002** (Python standard library only in `methods/`).

---

## 1. Add Known-Answer Tests (KATs) & Edge Cases for Playfair and ADFGVX Ciphers

- **Labels**: `good first issue`, `python`, `testing`
- **Estimated Effort**: Small (1–2 hours)
- **Context**: Classical and historical ciphers should have thorough edge-case coverage (empty strings, non-alphabetic characters, repeated digraphs like `LL` in Playfair, and key normalization in ADFGVX).
- **File Pointers**:
  - `methods/classical/playfair.py`
  - `methods/classical/tests/test_playfair.py`
  - `methods/historical/adfgvx.py`
  - `methods/historical/tests/test_adfgvx.py`
- **Acceptance Criteria**:
  - [ ] Add parameterized `pytest` cases covering repeated letters, `J`/`I` equivalence in Playfair, punctuation stripping, and roundtrip encryption/decryption.
  - [ ] Add ADFGVX cases for short keys, duplicate key characters, and digits `0–9`.
  - [ ] `python3 -m pylint methods/` remains at `10.00/10`.
- **Verification**:
  ```bash
  python3 -m pytest methods/classical/tests/test_playfair.py methods/historical/tests/test_adfgvx.py -q
  python3 -m pylint methods/
  ```
- **Create Issue Command**:
  ```bash
  gh issue create --title "test: add KATs and edge-case tests for Playfair and ADFGVX ciphers" --label "good first issue,testing" --body "See docs/good-first-issues.md#1-add-known-answer-tests-kats--edge-cases-for-playfair-and-adfgvx-ciphers"
  ```

---

## 2. Resolve Pre-Existing Frontend ESLint Warnings

- **Labels**: `good first issue`, `frontend`, `code-quality`
- **Estimated Effort**: Small (1–2 hours)
- **Context**: `cd web && npm run lint` currently passes with `0` errors and `13` pre-existing warnings (unused variables and `react-hooks/set-state-in-effect`). Cleaning these up moves the frontend closer to zero-warning lint hygiene.
- **File Pointers**:
  - `web/eslint.config.mjs`
  - `web/src/components/catalogue/ExhibitCatalogueClient.tsx`
  - `web/src/components/museum/MuseumCanvas.tsx`
  - `web/src/components/museum/workbench/`
- **Acceptance Criteria**:
  - [ ] Run `cd web && npm run lint` to list all warnings.
  - [ ] Resolve unused variable warnings and refactor `set-state-in-effect` warnings without altering runtime behavior or breaking `MuseumCanvas` WebGL isolation rules.
  - [ ] `npm run lint` reports `0` errors and reduced/zero warnings.
- **Verification**:
  ```bash
  cd web && npm run lint && npx tsc --noEmit && npm test -- --watchAll=false
  ```
- **Create Issue Command**:
  ```bash
  gh issue create --title "chore(web): resolve pre-existing ESLint warnings" --label "good first issue,code-quality" --body "See docs/good-first-issues.md#2-resolve-pre-existing-frontend-eslint-warnings"
  ```

---

## 3. Add Accessible Keyboard Shortcut Reference Modal to `/3d` Museum HUD

- **Labels**: `good first issue`, `accessibility`, `frontend`
- **Estimated Effort**: Small–Medium (2–3 hours)
- **Context**: The `/3d` museum supports keyboard controls (`WASD`/Arrows, `[M]` for the 2D floorplan map, `Escape` to close modals). Adding a `?` / `Keyboard Shortcuts` button and accessible dialog in the HUD helps keyboard-only visitors discover navigation controls.
- **File Pointers**:
  - `web/src/components/museum/hud/`
  - `web/app/3d/page.tsx`
  - `web/tests/e2e/museum-3d.spec.ts`
- **Acceptance Criteria**:
  - [ ] Add a `Keyboard Shortcuts` trigger button in the `/3d` HUD with `pointer-events-auto`.
  - [ ] Render a `role="dialog"` modal listing movement, map (`M`), and exit (`Escape`) shortcuts, with `Escape` closing and focus restoration.
  - [ ] Add a Jest or Playwright test verifying open/close and `Escape` behavior.
- **Verification**:
  ```bash
  cd web && npm run lint && npx tsc --noEmit && npm test -- --watchAll=false
  ```
- **Create Issue Command**:
  ```bash
  gh issue create --title "feat(3d): add accessible keyboard shortcut reference modal to HUD" --label "good first issue,accessibility" --body "See docs/good-first-issues.md#3-add-accessible-keyboard-shortcut-reference-modal-to-3d-museum-hud"
  ```

---

## 4. Add "Copy Worked Example" Button with Live-Region Feedback to Learning Path Steps

- **Labels**: `good first issue`, `frontend`, `ux`
- **Estimated Effort**: Small (1–2 hours)
- **Context**: Visitors reading worked examples in `/learn/[pathSlug]/[stepSlug]` often want to copy inputs into an exhibit workbench. A copy button with accessible `aria-live="polite"` confirmation improves usability without changing `learningPaths.ts` data contracts.
- **File Pointers**:
  - `web/src/components/learn/StepInteractiveClient.tsx`
  - `web/app/learn/[pathSlug]/[stepSlug]/`
  - `web/src/components/learn/__tests__/`
- **Acceptance Criteria**:
  - [ ] Add a `Copy example` button next to worked examples with graceful fallback if `navigator.clipboard` is unavailable.
  - [ ] Announce `"Copied to clipboard"` in a screen-reader `aria-live="polite"` region.
  - [ ] Add unit tests in `web/src/components/learn/__tests__/` covering click and clipboard mock behavior.
- **Verification**:
  ```bash
  cd web && npm run lint && npx tsc --noEmit && npm test -- --watchAll=false
  ```
- **Create Issue Command**:
  ```bash
  gh issue create --title "feat(learn): add Copy Worked Example button with aria-live feedback" --label "good first issue,frontend" --body "See docs/good-first-issues.md#4-add-copy-worked-example-button-with-live-region-feedback-to-learning-path-steps"
  ```

---

## 5. Add Interactive Search/Filter to the TLS 1.3 Glossary

- **Labels**: `good first issue`, `frontend`, `protocols`
- **Estimated Effort**: Small (1–2 hours)
- **Context**: The TLS 1.3 walkthrough renders 7 RFC 8446 glossary terms in `TlsGlossaryAndReferences.tsx`. Adding a lightweight client filter input (or extracting a small client glossary filter island while keeping `three` imports at zero) makes it easy to jump to terms like `HKDF-Expand-Label` or `0-RTT`.
- **File Pointers**:
  - `web/src/data/tls13Walkthrough.ts`
  - `web/src/components/protocols/TlsGlossaryAndReferences.tsx`
  - `web/src/components/protocols/__tests__/TlsGlossaryAndReferences.test.tsx`
- **Acceptance Criteria**:
  - [ ] Filter glossary terms by term name, RFC section, or definition substring (case-insensitive).
  - [ ] Show an accessible empty-state message when no terms match.
  - [ ] Maintain zero `three` imports and pass all existing + new Jest tests.
- **Verification**:
  ```bash
  cd web && npm run lint && npx tsc --noEmit && npm test -- --watchAll=false
  ```
- **Create Issue Command**:
  ```bash
  gh issue create --title "feat(tls13): add keyword filter to TLS 1.3 glossary" --label "good first issue,frontend" --body "See docs/good-first-issues.md#5-add-interactive-searchfilter-to-the-tls-13-glossary"
  ```

---

## 6. Implement Pure-Python Rail Fence Cipher Module (`pylint 10/10`)

- **Labels**: `good first issue`, `python`, `classical`
- **Estimated Effort**: Small–Medium (2–3 hours)
- **Context**: Expand the classical Python library with the Rail Fence transposition cipher following [`STYLE_GUIDE.md`](../STYLE_GUIDE.md) (stdlib only, `encrypt`, `decrypt`, `pick_keys`, `main`, full type hints, docstrings).
- **File Pointers**:
  - `STYLE_GUIDE.md`
  - `methods/classical/__init__.py`
  - `methods/classical/caesar.py` (reference style)
  - `methods/classical/tests/`
- **Acceptance Criteria**:
  - [ ] Create `methods/classical/rail_fence.py` with `encrypt(plaintext: str, rails: int) -> str` and `decrypt(ciphertext: str, rails: int) -> str`, validating `rails >= 2`.
  - [ ] Export the module in `methods/classical/__init__.py`.
  - [ ] Add `methods/classical/tests/test_rail_fence.py` covering `rails=2`, `rails=3`, `rails=5`, short strings, and invalid rail counts.
  - [ ] `python3 -m pylint methods/` scores `10.00/10`.
- **Verification**:
  ```bash
  python3 -m pytest methods/classical/tests/test_rail_fence.py -q
  python3 -m pylint methods/
  ```
- **Create Issue Command**:
  ```bash
  gh issue create --title "feat(methods): add pure-Python Rail Fence cipher module" --label "good first issue,python" --body "See docs/good-first-issues.md#6-implement-pure-python-rail-fence-cipher-module-pylint-1010"
  ```

---

## 7. Clean Up Remaining Pytest Warnings in Lorenz & FastAPI Tests

- **Labels**: `good first issue`, `python`, `testing`
- **Estimated Effort**: Small (1–2 hours)
- **Context**: `python3 -m pytest -q` currently passes 963 tests with 5 warnings (a `RuntimeWarning` in Lorenz tests and `StarletteDeprecationWarning` in `web/api/`). Resolving these warnings keeps the backend test signal crisp.
- **File Pointers**:
  - `methods/historical/lorenz/tests/test_main.py`
  - `web/api/main.py`
  - `web/api/test_main.py`
- **Acceptance Criteria**:
  - [ ] Identify and fix the `RuntimeWarning` source in `methods/historical/lorenz/tests/test_main.py`.
  - [ ] Update any deprecated Starlette/FastAPI signature triggering `StarletteDeprecationWarning` without breaking API responses or `web/api/test_main.py`.
  - [ ] Preserve intentional educational `SecurityWarning` assertions for MD5/SHA-1 where tested.
- **Verification**:
  ```bash
  python3 -m pytest -q
  python3 -m pylint methods/
  ```
- **Create Issue Command**:
  ```bash
  gh issue create --title "chore(tests): resolve RuntimeWarning and StarletteDeprecationWarning in pytest" --label "good first issue,testing" --body "See docs/good-first-issues.md#7-clean-up-remaining-pytest-warnings-in-lorenz--fastapi-tests"
  ```
