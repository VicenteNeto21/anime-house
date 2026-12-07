import { test, expect } from '@playwright/test';

const ROUTES = ['/', '/lista', '/natal', '/anime/16498', '/player/16498/1'];

for (const route of ROUTES) {
  test(`rota ${route} carrega sem erro fatal`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
