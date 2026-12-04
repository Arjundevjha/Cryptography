# Launch Assets, Screenshots & Demo Guide

This guide documents how to deterministically capture launch screenshots for the **Cryptography Museum**, upload them to external hosting (GitHub Release assets or CDN), and embed them in [`README.md`](../README.md) with accessible alt text.

> [!IMPORTANT]
> **Zero Binary Asset Commits**: Never commit `.png`, `.jpg`, `.webp`, `.gif`, or `.mp4` files to git. The output directory `artifacts/launch-media/` is listed in [`.gitignore`](../.gitignore). All launch media must be hosted externally and linked via HTTPS URLs.

---

## 1. Reproducible Screenshot Capture

The capture script [`web/scripts/capture-launch-assets.mjs`](../web/scripts/capture-launch-assets.mjs) launches Playwright Chromium in a clean, incognito browser context (empty `localStorage`, `reducedMotion: 'reduce'`, `deviceScaleFactor: 2`, SwiftShader WebGL enabled for `/3d`) and captures desktop (`1440×900` logical / `2880×1800` Retina) and mobile (`390×844` logical / `780×1688` Retina) screenshots of all five core routes.

### Prerequisites

- Node.js `22.x` and Playwright Chromium installed (`cd web && npm ci && npx playwright install chromium`)
- Local Next.js server running (development or production preview)

### Run Locally

```bash
# Terminal 1: Start the web app (or `npm run dev:all` to include the FastAPI backend)
cd web
npm run dev

# Terminal 2: Capture all 10 screenshots + manifest.json into artifacts/launch-media/
cd web
npm run capture:launch
```

### Options

| Flag / Env Var | Default | Description |
| :--- | :--- | :--- |
| `--base-url <url>` / `LAUNCH_BASE_URL` | `http://127.0.0.1:3000` | Target server URL (local dev, `next start`, or preview URL). |
| `--out-dir <path>` / `LAUNCH_OUTPUT_DIR` | `artifacts/launch-media/` | Ignored output directory for PNGs and `manifest.json`. |
| `--skip-3d` | `false` | Skip `/3d` if running in a headless environment without WebGL. |

Example targeting a custom preview port:

```bash
cd web
LAUNCH_BASE_URL=http://127.0.0.1:3099 npm run capture:launch
```

---

## 2. Screenshot Asset Inventory & Accessible Alt Text

Every screenshot generated in `artifacts/launch-media/` has pre-written descriptive alt text for use in `README.md`, release notes, and social cards:

| File | Route | Viewport (Logical) | Accessible Alt Text |
| :--- | :--- | :--- | :--- |
| `home-desktop.png` | `/` | Desktop (`1440×900`) | `Cryptography Museum 2D homepage showing the three historical wings, guided learning paths overview, TLS 1.3 walkthrough entry card, and optional 3D gallery link` |
| `home-mobile.png` | `/` | Mobile (`390×844`) | `Cryptography Museum 2D homepage on a mobile viewport with responsive navigation header and stacked wing cards` |
| `exhibits-desktop.png` | `/exhibits` | Desktop (`1440×900`) | `Cryptography Museum 25-exhibit catalogue featuring wing filters, search bar, and exhibit cards across Classical, Historical, and Modern wings` |
| `exhibits-mobile.png` | `/exhibits` | Mobile (`390×844`) | `Cryptography Museum exhibit catalogue on mobile showing stacked filter controls and exhibit summary cards` |
| `learn-desktop.png` | `/learn` | Desktop (`1440×900`) | `Guided Learning Paths index displaying three structured cryptography curricula with local progress indicators and step counts` |
| `learn-mobile.png` | `/learn` | Mobile (`390×844`) | `Guided Learning Paths index on mobile showing stacked curriculum cards with local-only progress badges` |
| `tls-1-3-desktop.png` | `/protocols/tls-1-3` | Desktop (`1440×900`) | `Interactive RFC 8446 TLS 1.3 protocol walkthrough showing the 7-stage Full 1-RTT handshake timeline, simplified vs. detailed toggle, and educational-only notice` |
| `tls-1-3-mobile.png` | `/protocols/tls-1-3` | Mobile (`390×844`) | `TLS 1.3 protocol walkthrough on a mobile viewport with stacked stage selector and illustrative synthetic payload inspector` |
| `museum-3d-desktop.png` | `/3d` | Desktop (`1440×900`) | `Interactive 3D WebGL Cryptography Museum foyer rendered in Three.js with radial wing architecture, HUD controls, and Museum Passport badge` |
| `museum-3d-mobile.png` | `/3d` | Mobile (`390×844`) | `Interactive 3D WebGL Cryptography Museum on mobile showing the Three.js canvas and compact HUD controls` |

---

## 3. Launch Demo Walkthrough Clip (Storyboard)

When recording a short 60–90 second launch walkthrough video (`1920×1080`, `30fps` MP4/WebM) for release notes or social launch posts:

1. **0:00–0:15 — 2D Entry (`/`)**: Show the accessible 2D homepage, highlight the educational-only notice and zero-WebGL instant load.
2. **0:15–0:35 — Exhibit Workbench (`/exhibits` → `/exhibits/caesar-cipher` or `/exhibits/aes-gcm`)**: Filter exhibits, open an exhibit detail page, run an encrypt/decrypt roundtrip, and show primary-source references.
3. **0:35–0:50 — Guided Learning Path (`/learn`)**: Open a learning path step, inspect a worked example, and answer a knowledge check showing immediate feedback.
4. **0:50–1:10 — TLS 1.3 Walkthrough (`/protocols/tls-1-3`)**: Step through stages 1–7 of the 1-RTT handshake, toggle `Detailed Protocol`, and click a node in the HKDF Key Schedule diagram.
5. **1:10–1:30 — 3D Museum (`/3d`)**: Enter the Three.js radial gallery, open the `[M]` 2D floorplan map, and teleport to an exhibit pedestal.

**Demo Clip Alt Text**:
> `Screen recording walking through the Cryptography Museum: 2D homepage, 25-exhibit catalogue with live cipher workbench, guided learning path knowledge check, RFC 8446 TLS 1.3 handshake and HKDF key schedule walkthrough, and the interactive 3D Three.js gallery.`

---

## 4. Uploading to GitHub Release Assets & Wiring `README.md`

### Option A: Upload via GitHub CLI (`gh`)

Create a dedicated asset release (or attach to the launch tag) so URLs remain stable and outside git history:

```bash
# 1. Generate the screenshots locally
cd web && npm run capture:launch && cd ..

# 2. Create a release and upload all PNGs + manifest
gh release create launch-media-v1 \
  artifacts/launch-media/*.png \
  artifacts/launch-media/manifest.json \
  --title "Launch Media Assets (v1)" \
  --notes "Hosted screenshots and capture manifest for README.md and launch communications."
```

### Option B: Upload via GitHub Web UI

1. Navigate to **Releases → Draft a new release** in the GitHub repository.
2. Tag `launch-media-v1`, drag-and-drop the files from `artifacts/launch-media/`, and publish.
3. Copy the resulting `https://github.com/Arjundevjha/Cryptography/releases/download/launch-media-v1/<filename>.png` URLs (or CDN URLs).

### Wiring Hosted URLs into `README.md`

Once uploaded, replace the `[!NOTE]` placeholder in [`README.md`](../README.md) with a responsive gallery block using the alt text from Section 2:

```markdown
## 📸 Screenshots

| 2D Museum & Exhibits | TLS 1.3 Walkthrough | 3D WebGL Gallery |
| :---: | :---: | :---: |
| ![Cryptography Museum 2D homepage showing the three historical wings, guided learning paths overview, TLS 1.3 walkthrough entry card, and optional 3D gallery link](https://github.com/Arjundevjha/Cryptography/releases/download/launch-media-v1/home-desktop.png) | ![Interactive RFC 8446 TLS 1.3 protocol walkthrough showing the 7-stage Full 1-RTT handshake timeline, simplified vs. detailed toggle, and educational-only notice](https://github.com/Arjundevjha/Cryptography/releases/download/launch-media-v1/tls-1-3-desktop.png) | ![Interactive 3D WebGL Cryptography Museum foyer rendered in Three.js with radial wing architecture, HUD controls, and Museum Passport badge](https://github.com/Arjundevjha/Cryptography/releases/download/launch-media-v1/museum-3d-desktop.png) |
```
