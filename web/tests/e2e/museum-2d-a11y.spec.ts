import { expect, test } from '@playwright/test';

const TARGET_VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 667 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1280', width: 1280, height: 800 },
];

const TARGET_ROUTES = ['/', '/exhibits', '/exhibits/aes'];

test.describe('2D Museum Responsive & Accessibility QA (ARJ-16)', () => {
  for (const vp of TARGET_VIEWPORTS) {
    for (const route of TARGET_ROUTES) {
      test(`${route} has zero horizontal overflow at ${vp.name}`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(route);

        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });
        expect(overflow).toBe(false);
      });
    }
  }

  for (const route of TARGET_ROUTES) {
    test(`${route} has valid heading hierarchy (single h1, no skipped levels)`, async ({
      page,
    }) => {
      await page.goto(route);
      const headings = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) =>
          Number(el.tagName.slice(1))
        );
      });

      expect(headings.filter((lvl) => lvl === 1)).toHaveLength(1);
      expect(headings[0]).toBe(1);
      for (let i = 1; i < headings.length; i++) {
        expect(headings[i] - headings[i - 1]).toBeLessThanOrEqual(1);
      }
    });
  }

  test('supports keyboard-only navigation, skip-link activation, landmarks, search/filter/reset, and reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    // Reduced motion disables smooth scrolling
    const scrollBehavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior
    );
    expect(scrollBehavior).toBe('auto');

    // Semantic landmarks present
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('nav[aria-label="Primary"]')).toBeVisible();
    await expect(page.locator('main#main-content')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();

    // Skip link focuses #main-content when activated via keyboard
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();

    // Navigate to catalogue and operate search, category filter, and reset via keyboard
    await page.goto('/exhibits');
    const searchBox = page.getByRole('searchbox', { name: /search exhibits/i });
    await searchBox.focus();
    await page.keyboard.type('enigma');
    await expect(page.locator('main [role="status"]')).toContainText(/showing 1 of 25/i);

    const resetBtn = page.getByRole('button', { name: /reset filters/i });
    await resetBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('main [role="status"]')).toContainText(/showing 25 of 25/i);

    const classicalBtn = page.getByRole('button', { name: /^Classical$/i });
    await classicalBtn.focus();
    await page.keyboard.press('Enter');
    await expect(classicalBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('main [role="status"]')).toContainText(/showing 7 of 25/i);
  });
});
