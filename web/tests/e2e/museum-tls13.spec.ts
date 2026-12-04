import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 667 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1280', width: 1280, height: 800 },
];

const KEY_SCHEDULE_STEPS = [
  'Early Secret',
  'Handshake Secret',
  'Handshake Traffic Secrets',
  'Master Secret',
  'Application Traffic Keys & Per-Record IV',
];

const CRYPTO_ROLE_TEST_IDS = [
  'tls-role-card-key-exchange',
  'tls-role-card-key-derivation',
  'tls-role-card-authentication',
  'tls-role-card-transcript-integrity',
  'tls-role-card-aead-record',
];

function isExternalHttpRequest(rawUrl: string): boolean {
  const url = new URL(rawUrl);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return false;
  }
  return (
    url.hostname !== 'localhost' &&
    url.hostname !== '127.0.0.1' &&
    url.hostname !== 'va.vercel-scripts.com'
  );
}

test.describe('TLS 1.3 Protocol Walkthrough E2E QA (ARJ-26)', () => {
  test('renders /protocols/tls-1-3 with WebGL disabled, 0 canvas/.glb/external requests, and educational notices', async ({
    page,
  }) => {
    const glbRequests: string[] = [];
    const externalHostRequests: string[] = [];
    const pageErrors: string[] = [];

    await page.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        contextId: string,
        ...args: unknown[]
      ) {
        if (
          contextId === 'webgl' ||
          contextId === 'webgl2' ||
          contextId === 'experimental-webgl'
        ) {
          return null;
        }
        return origGetContext.apply(this, [contextId, ...args] as Parameters<typeof origGetContext>);
      } as typeof origGetContext;
    });

    page.on('request', (req) => {
      const rawUrl = req.url();
      const parsed = new URL(rawUrl);
      if (parsed.pathname.endsWith('.glb')) {
        glbRequests.push(rawUrl);
      }
      if (isExternalHttpRequest(rawUrl)) {
        externalHostRequests.push(rawUrl);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto('/protocols/tls-1-3');
    expect(response?.status()).toBeLessThan(400);
    await expect(
      page.getByRole('heading', { level: 1, name: /TLS 1\.3 Protocol Walkthrough/i })
    ).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(glbRequests).toEqual([]);
    expect(externalHostRequests).toEqual([]);
    expect(pageErrors).toEqual([]);

    await expect(page.getByTestId('tls-educational-notice')).toBeVisible();
    await expect(page.getByTestId('tls-key-schedule-illustrative-notice')).toBeVisible();
    await expect(page.getByTestId('tls-limitations-notice')).toBeVisible();
    await expect(page.getByTestId('tls-comparison-12-vs-13')).toBeVisible();
    await expect(page.getByTestId('tls-comparison-full-vs-psk')).toBeVisible();

    const glossaryTerms = page.locator('[data-testid^="tls-glossary-term-"]');
    await expect(glossaryTerms).toHaveCount(7);
    await expect(glossaryTerms.first()).toBeVisible();

    const references = page.locator('[data-testid^="tls-reference-"]');
    await expect(references).toHaveCount(5);
    await expect(references.first()).toBeVisible();
  });

  test('supports 7-stage navigation, simplified/detailed toggle, key schedule inspection, roles, and exhibit links offline', async ({
    page,
  }) => {
    const externalHostRequests: string[] = [];
    const pageErrors: string[] = [];

    page.on('request', (req) => {
      const rawUrl = req.url();
      if (isExternalHttpRequest(rawUrl)) {
        externalHostRequests.push(rawUrl);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/protocols/tls-1-3');

    const stageNav = page.locator('nav[aria-label="TLS 1.3 handshake stages"]');
    const prevBtn = page.getByRole('button', { name: /previous stage/i });
    const nextBtn = page.getByRole('button', { name: /next stage/i });

    await expect(page.getByText('Stage 1 of 7', { exact: true })).toBeVisible();
    await expect(prevBtn).toBeDisabled();
    await expect(nextBtn).toBeEnabled();
    await expect(stageNav.locator('button').nth(0)).toHaveAttribute('aria-current', 'step');
    await expect(page.getByText(/Illustrative synthetic example/i).first()).toBeVisible();

    for (let step = 2; step <= 7; step += 1) {
      await nextBtn.click();
      await expect(page.getByText(`Stage ${step} of 7`, { exact: true })).toBeVisible();
      await expect(page.getByText(/Illustrative synthetic example/i).first()).toBeVisible();
    }

    await expect(nextBtn).toBeDisabled();
    await expect(prevBtn).toBeEnabled();

    await prevBtn.click();
    await expect(page.getByText('Stage 6 of 7', { exact: true })).toBeVisible();

    const stage3Btn = stageNav.locator('button').nth(2);
    await stage3Btn.click();
    await expect(page.getByText('Stage 3 of 7', { exact: true })).toBeVisible();
    await expect(stage3Btn).toHaveAttribute('aria-current', 'step');

    const simplifiedBtn = page.getByRole('button', { name: /simplified overview/i });
    const detailedBtn = page.getByRole('button', { name: /detailed protocol/i });

    await detailedBtn.click();
    await expect(detailedBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Stage 3 of 7', { exact: true })).toBeVisible();
    await expect(page.getByText(/RFC 8446 §7\.1/i).first()).toBeVisible();

    await simplifiedBtn.click();
    await expect(simplifiedBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Stage 3 of 7', { exact: true })).toBeVisible();

    const keyScheduleNav = page.locator('nav[aria-label="TLS 1.3 key schedule steps"]');
    for (let idx = 0; idx < KEY_SCHEDULE_STEPS.length; idx += 1) {
      const nodeBtn = keyScheduleNav.locator('button').nth(idx);
      await nodeBtn.click();
      await expect(nodeBtn).toHaveAttribute('aria-current', 'step');
      await expect(
        page.getByText(`Step ${idx + 1} of 5: ${KEY_SCHEDULE_STEPS[idx]}`)
      ).toBeVisible();
      await expect(page.getByText('HKDF Inputs', { exact: true })).toBeVisible();
      await expect(page.getByText('Transcript-Hash Context', { exact: true })).toBeVisible();
      await expect(page.getByText('Derived Outputs', { exact: true })).toBeVisible();
    }

    for (const roleTestId of CRYPTO_ROLE_TEST_IDS) {
      await expect(page.getByTestId(roleTestId)).toBeVisible();
    }

    await page.locator('a[href="/exhibits/hkdf"]').first().click();
    await expect(page).toHaveURL(/\/exhibits\/hkdf$/);
    await expect(page.locator('h1')).toBeVisible();

    expect(externalHostRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  for (const vp of VIEWPORTS) {
    test(`/protocols/tls-1-3 has zero horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/protocols/tls-1-3');

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);
    });
  }

  test('/protocols/tls-1-3 has valid heading hierarchy (single h1, no skipped levels)', async ({
    page,
  }) => {
    await page.goto('/protocols/tls-1-3');
    const headings = await page.evaluate(() =>
      Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) =>
        Number(el.tagName.slice(1))
      )
    );

    expect(headings.filter((lvl) => lvl === 1)).toHaveLength(1);
    expect(headings[0]).toBe(1);
    for (let i = 1; i < headings.length; i += 1) {
      expect(headings[i] - headings[i - 1]).toBeLessThanOrEqual(1);
    }
  });

  test('supports skip-link activation, keyboard-only navigation, semantic landmarks, and reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/protocols/tls-1-3');

    const scrollBehavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior
    );
    expect(scrollBehavior).toBe('auto');

    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.locator('nav[aria-label="Primary"]')).toBeVisible();
    await expect(page.locator('main#main-content')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();

    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();

    const nextBtn = page.getByRole('button', { name: /next stage/i });
    await nextBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Stage 2 of 7', { exact: true })).toBeVisible();

    const detailedBtn = page.getByRole('button', { name: /detailed protocol/i });
    await detailedBtn.focus();
    await page.keyboard.press('Enter');
    await expect(detailedBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Stage 2 of 7', { exact: true })).toBeVisible();

    const handshakeSecretBtn = page
      .locator('nav[aria-label="TLS 1.3 key schedule steps"] button')
      .nth(1);
    await handshakeSecretBtn.focus();
    await page.keyboard.press('Enter');
    await expect(handshakeSecretBtn).toHaveAttribute('aria-current', 'step');
    await expect(page.getByText('Step 2 of 5: Handshake Secret')).toBeVisible();
  });
});
