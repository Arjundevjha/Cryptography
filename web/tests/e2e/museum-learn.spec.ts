import { expect, test } from '@playwright/test';

const LEARN_ROUTES = [
  '/learn',
  '/learn/history-of-secret-writing',
  '/learn/history-of-secret-writing/scytale',
  '/learn/mathematics-behind-cryptography/rsa-signatures',
  '/learn/modern-cryptographic-engineering/aes-gcm',
];

const VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 667 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1280', width: 1280, height: 800 },
];

test.describe('Guided Learning Paths E2E QA (ARJ-21)', () => {
  for (const route of LEARN_ROUTES) {
    test(`renders ${route} cleanly with WebGL disabled and 0 .glb requests`, async ({ page }) => {
      const glbRequests: string[] = [];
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
        if (new URL(req.url()).pathname.endsWith('.glb')) {
          glbRequests.push(req.url());
        }
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));

      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('canvas')).toHaveCount(0);
      expect(glbRequests).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }

  test('completes full learner journey: wrong -> right -> reload -> complete -> reset without touching passport', async ({
    page,
  }) => {
    const outboundProgressRequests: string[] = [];
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (url.pathname.includes('progress') || url.pathname.includes('analytics')) {
        outboundProgressRequests.push(req.url());
      }
    });

    await page.goto('/learn');
    await page.evaluate(() => {
      window.localStorage.removeItem('cryptography-museum-learning-progress-v1');
      window.localStorage.setItem('cryptography-museum-passport-v1', JSON.stringify(['caesar']));
    });
    await page.reload();

    // Navigate into Path B (5 steps)
    await page.locator('a[href="/learn/mathematics-behind-cryptography"]').click();
    await expect(page).toHaveURL(/\/learn\/mathematics-behind-cryptography$/);

    // Start Step 1 (affine)
    await page.locator('a[href="/learn/mathematics-behind-cryptography/affine"]').first().click();
    await expect(page).toHaveURL(/\/learn\/mathematics-behind-cryptography\/affine$/);

    // Answer wrong first (index 1), verify feedback & not marked complete
    const radios = page.locator('input[type="radio"]');
    await radios.nth(1).check();
    await page.getByRole('button', { name: /check answer/i }).click();
    await expect(page.getByText(/Valid multipliers like 3, 5, 7, and 9/i)).toBeVisible();
    await expect(page.getByText('Step Completed')).toHaveCount(0);

    // Retry and answer right (index 0)
    await page.getByRole('button', { name: /try again/i }).click();
    await radios.nth(0).check();
    await page.getByRole('button', { name: /check answer/i }).click();
    await expect(page.getByText(/Step Completed/i)).toBeVisible();

    // Advance to Step 2 and reload browser to verify localStorage persistence
    await page.getByRole('link', { name: /next:/i }).click();
    await expect(page).toHaveURL(/\/learn\/mathematics-behind-cryptography\/diffie-hellman$/);
    await page.reload();

    // Complete steps 2, 3, 4, 5
    const remainingSlugs = ['diffie-hellman', 'rsa', 'rsa-signatures', 'ecc'];
    for (let i = 0; i < remainingSlugs.length; i += 1) {
      await expect(page).toHaveURL(
        new RegExp(`/learn/mathematics-behind-cryptography/${remainingSlugs[i]}$`)
      );
      await page.locator('input[type="radio"]').first().check();
      const checkBtn = page.getByRole('button', { name: /check answer/i });
      await expect(checkBtn).toBeEnabled();
      await checkBtn.click();
      await expect(page.getByText(/Step Completed/i)).toBeVisible();

      if (i < remainingSlugs.length - 1) {
        await page.getByRole('link', { name: /next:/i }).click();
      } else {
        await page.getByRole('link', { name: /finish path/i }).click();
      }
    }

    await expect(page).toHaveURL(/\/learn\/mathematics-behind-cryptography/);
    await expect(page.getByText(/Progress: 5 of 5 steps complete/i)).toBeVisible();
    await expect(page.getByText(/Path Complete — Mathematics Behind Cryptography/i)).toBeVisible();
    await expect(
      page.locator('a[href="/learn/modern-cryptographic-engineering"]')
    ).toBeVisible();

    // Reset progress with confirmation and verify passport storage is untouched
    await page.getByRole('button', { name: /reset progress/i }).click();
    await page.getByRole('button', { name: /confirm reset/i }).click();
    await expect(page.getByText(/Progress: 0 of 5 steps complete/i)).toBeVisible();

    const passportValue = await page.evaluate(() =>
      window.localStorage.getItem('cryptography-museum-passport-v1')
    );
    expect(passportValue).toBe(JSON.stringify(['caesar']));
    expect(outboundProgressRequests).toEqual([]);
  });

  for (const vp of VIEWPORTS) {
    for (const route of LEARN_ROUTES.slice(0, 3)) {
      test(`${route} has zero horizontal overflow at ${vp.name}`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(route);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(overflow).toBe(false);
      });
    }
  }

  for (const route of LEARN_ROUTES.slice(0, 3)) {
    test(`${route} has valid heading hierarchy`, async ({ page }) => {
      await page.goto(route);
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
  }

  test('supports skip-link activation, keyboard-only quiz interaction, and reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/learn/history-of-secret-writing/scytale');

    const scrollBehavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior
    );
    expect(scrollBehavior).toBe('auto');

    // Skip-link activation focuses #main-content
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    const focusedId = await page.evaluate(() => document.activeElement?.id);
    expect(focusedId).toBe('main-content');

    // Keyboard-only radio selection and submission
    const firstRadio = page.locator('input[type="radio"]').first();
    await firstRadio.focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    const submitBtn = page.getByRole('button', { name: /check answer/i });
    await submitBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(/Step Completed/i)).toBeVisible();
  });
});
