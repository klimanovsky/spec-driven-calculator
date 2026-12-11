import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('walking skeleton', () => {
  test('[G-5][FR-26] the page loads and shows 0', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Calculator');
    await expect(page.getByRole('status', { name: 'Display' })).toHaveText('0');
  });

  test('[NFR-8][NFR-11] axe finds no violations in this color scheme', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('status', { name: 'Display' })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('[NFR-16] makes no requests beyond its own origin', async ({ page, baseURL }) => {
    const foreign: string[] = [];
    page.on('request', (request) => {
      if (baseURL === undefined || !request.url().startsWith(baseURL)) foreign.push(request.url());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(foreign).toEqual([]);
  });
});
