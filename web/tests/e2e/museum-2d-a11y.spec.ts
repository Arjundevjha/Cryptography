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

  test('supports keyboard-only navigation, landmarks, search/filter/reset, and reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    // Semantic landmarks present
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('nav[aria-label="Primary"]')).toBeVisible();
    await expect(page.locator('main#main-content')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();

    // Skip link works via Tab
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();

    // Navigate to catalogue and operate search & reset via keyboard
    await page.goto('/exhibits');
    const searchBox = page.getByRole('searchbox', { name: /search exhibits/i });
    await searchBox.focus();
    await page.keyboard.type('enigma');
    await expect(page.locator('main [role="status"]')).toContainText(/showing 1 of 25/i);

    const resetBtn = page.getByRole('button', { name: /reset filters/i });
    await resetBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('main [role="status"]')).toContainText(/showing 25 of 25/i);
  });
});
