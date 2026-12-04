#!/usr/bin/env node
/**
 * Deterministic Playwright launch screenshot capture script.
 *
 * Captures clean desktop and mobile screenshots of the core museum routes into
 * an ignored output directory (`artifacts/launch-media/` by default) and writes
 * a `manifest.json` summarizing dimensions and byte sizes.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_OUT_DIR = path.resolve(REPO_ROOT, 'artifacts/launch-media');

const VIEWPORTS = [
  {
    name: 'desktop',
    viewport: { width: 1440, height: 900 },
    isMobile: false,
    hasTouch: false,
  },
  {
    name: 'mobile',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  },
];

const TARGET_ROUTES = [
  { key: 'home', route: '/', is3d: false },
  { key: 'exhibits', route: '/exhibits', is3d: false },
  { key: 'learn', route: '/learn', is3d: false },
  { key: 'tls-1-3', route: '/protocols/tls-1-3', is3d: false },
  { key: 'museum-3d', route: '/3d', is3d: true },
];

function parseArgs(argv) {
  let baseUrl =
    process.env.LAUNCH_BASE_URL ||
    process.env.PLAYWRIGHT_BASE_URL ||
    'http://localhost:3000';
  let outDir = process.env.LAUNCH_OUTPUT_DIR || DEFAULT_OUT_DIR;
  let skip3d = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base-url' && argv[i + 1]) {
      baseUrl = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--base-url=')) {
      baseUrl = arg.slice('--base-url='.length);
    } else if (arg === '--out-dir' && argv[i + 1]) {
      outDir = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--out-dir=')) {
      outDir = arg.slice('--out-dir='.length);
    } else if (arg === '--skip-3d') {
      skip3d = true;
    }
  }

  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const resolvedOutDir = path.resolve(outDir);
  if (
    resolvedOutDir !== REPO_ROOT &&
    !resolvedOutDir.startsWith(`${REPO_ROOT}${path.sep}`)
  ) {
    throw new Error(
      `Output directory must reside within repository root (${REPO_ROOT}): ${resolvedOutDir}`
    );
  }

  return {
    baseUrl: normalizedBase,
    outDir: resolvedOutDir,
    skip3d,
  };
}

async function launchBrowser() {
  const swiftshaderArgs = [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
  ];

  if (process.platform === 'darwin' && !process.env.CI) {
    try {
      return await chromium.launch({
        channel: 'chrome',
        headless: true,
      });
    } catch {
      // Fall back to bundled Chromium if system Chrome is unavailable.
    }
  }

  return chromium.launch({
    headless: true,
    args: swiftshaderArgs,
  });
}

async function readPngDimensions(filePath) {
  const buf = await fs.readFile(filePath);
  const PNG_SIGNATURE = '89504e470d0a1a0a';
  if (buf.length < 24 || buf.subarray(0, 8).toString('hex') !== PNG_SIGNATURE) {
    throw new Error(`Invalid PNG header in ${filePath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
  };
}

async function captureRoute(context, baseUrl, outDir, target, profile) {
  const page = await context.newPage();
  const targetUrl = `${baseUrl}${target.route}`;
  const fileName = `${target.key}-${profile.name}.png`;
  const filePath = path.join(outDir, fileName);

  try {
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });

    try {
      await page.waitForLoadState('networkidle', { timeout: 6000 });
    } catch {
      // Dev server HMR or analytics sockets can remain open; continue once DOM/fonts settle.
    }

    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });

    if (target.is3d) {
      const canvas = page.locator('canvas').first();
      await canvas.waitFor({ state: 'visible', timeout: 20000 });
      const box = await canvas.boundingBox();
      if (!box || box.width <= 200 || box.height <= 200) {
        throw new Error(
          `3D canvas did not reach expected size on ${target.route} (${profile.name})`
        );
      }
      await page.waitForTimeout(1200);
    } else {
      await page.locator('main').first().waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(300);
    }

    await page.screenshot({
      path: filePath,
      fullPage: false,
      animations: 'disabled',
    });

    const stats = await readPngDimensions(filePath);
    return {
      file: fileName,
      route: target.route,
      profile: profile.name,
      viewport: profile.viewport,
      width: stats.width,
      height: stats.height,
      bytes: stats.bytes,
    };
  } finally {
    await page.close();
  }
}

async function main() {
  const { baseUrl, outDir, skip3d } = parseArgs(process.argv.slice(2));
  await fs.mkdir(outDir, { recursive: true });

  const routes = skip3d
    ? TARGET_ROUTES.filter((item) => !item.is3d)
    : TARGET_ROUTES;

  const browser = await launchBrowser();
  const assets = [];

  try {
    for (const profile of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: profile.viewport,
        isMobile: profile.isMobile,
        hasTouch: profile.hasTouch,
        deviceScaleFactor: 2,
        reducedMotion: 'reduce',
      });

      try {
        for (const target of routes) {
          const entry = await captureRoute(context, baseUrl, outDir, target, profile);
          assets.push(entry);
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    assets,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(`Captured ${assets.length} launch screenshots into ${outDir}`);
  for (const item of assets) {
    console.log(
      `  - ${item.file} (${item.route}, ${item.profile}): ${item.width}x${item.height} (${item.bytes} bytes)`
    );
  }
}

main().catch((err) => {
  console.error('Launch asset capture failed:', err);
  process.exitCode = 1;
});
