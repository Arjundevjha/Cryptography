import { expect, test } from '@playwright/test';

const TWO_D_ROUTES = ['/', '/exhibits', '/exhibits/caesar', '/exhibits/aes'];

test.describe('2D Museum No-WebGL & Route Smoke Tests (ARJ-15)', () => {
  for (const route of TWO_D_ROUTES) {
    test(`renders ${route} without WebGL canvas or .glb network requests`, async ({ page }) => {
      const glbRequests: string[] = [];
      const pageErrors: string[] = [];

      page.on('request', (req) => {
        if (req.url().endsWith('.glb')) {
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

  test('returns 404 UI for unknown exhibit slug', async ({ page }) => {
    const response = await page.goto('/exhibits/unknown-cipher-404');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: /exhibit not found/i })).toBeVisible();
  });

  test('/3d and /3d?exhibit=caesar mount 3D canvas without errors', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/3d');
    await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });

    await page.goto('/3d?exhibit=caesar');
    await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });
    expect(pageErrors).toEqual([]);
  });
});
