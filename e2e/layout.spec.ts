import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

/**
 * Increment 8 (D-30): the Lovable layout in a real browser, in both color schemes (the light and
 * dark Playwright projects, NFR-11). Chromium is the MVP part of NFR-17.
 */

async function press(page: Page, names: readonly string[]) {
  for (const name of names) {
    await page.getByRole('button', { name, exact: true }).click();
  }
}

const twelveNines = Array.from({ length: 12 }, () => '9');

test.describe('layout', () => {
  test('[NFR-12][NFR-17] at 320 CSS px everything fits the viewport: no horizontal scrolling', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await press(page, [...twelveNines, 'times', ...twelveNines, 'plus', ...twelveNines]);
    for (const part of [
      page.getByRole('region', { name: 'Calculator' }),
      page.getByTestId('display-main'),
      page.getByRole('button', { name: 'divided by', exact: true }),
      page.getByRole('button', { name: 'equals', exact: true }),
    ]) {
      const box = await part.boundingBox();
      expect(box?.x).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? Infinity) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
    }
    // The whole page, not only the parts above (code review R2): nothing makes it scroll sideways.
    // An expression string: the e2e project has no DOM types (tsconfig), so a function body
    // using `document` would not type-check.
    const pageWidth = await page.evaluate<number>('document.documentElement.scrollWidth');
    expect(pageWidth).toBeLessThanOrEqual(320);
  });

  test('[NFR-12] the calculator is centered with a maximum width of 400 px', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto('/');
    const box = await page.getByRole('region', { name: 'Calculator' }).boundingBox();
    expect(box?.width).toBe(400);
    expect(Math.abs((box?.x ?? 0) * 2 + (box?.width ?? 0) - 1024)).toBeLessThanOrEqual(1);
  });

  test('[NFR-12] the main line shrinks to 1.5 rem, then wraps, and is never clipped', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const main = page.getByTestId('display-main');
    await expect(main).toHaveCSS('font-size', '40px');
    const oneLine = (await main.boundingBox())?.height ?? 0;

    await press(page, [...twelveNines, 'times', ...twelveNines, 'plus', ...twelveNines]);
    await expect(main).toHaveCSS('font-size', '24px');
    // 24 px at line-height 1.25 is 30 px a line: more than one line means it wrapped.
    expect((await main.boundingBox())?.height).toBeGreaterThan(oneLine);
    expect((await main.boundingBox())?.height).toBeGreaterThanOrEqual(60);
    await expect(main).toHaveCSS('overflow-wrap', 'anywhere');
    await expect(main).toHaveCSS('overflow-x', 'visible');
  });

  test('[NFR-12] at 320 CSS px an 11-character number shrinks below 2.5 rem instead of wrapping', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const main = page.getByTestId('display-main');
    const oneLine = (await main.boundingBox())?.height ?? 0;
    await press(page, '123456789'.split(''));
    await expect(main).toHaveText('123,456,789');
    await expect(main).not.toHaveCSS('font-size', '40px');
    expect((await main.boundingBox())?.height).toBeLessThanOrEqual(oneLine);
  });

  test('[NFR-12] at 375 CSS px an 11-character number still fits at 2.5 rem', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/');
    const main = page.getByTestId('display-main');
    const oneLine = (await main.boundingBox())?.height ?? 0;
    await press(page, '123456789'.split(''));
    await expect(main).toHaveCSS('font-size', '40px');
    expect((await main.boundingBox())?.height).toBeLessThanOrEqual(oneLine);
  });

  test('[NFR-26][NFR-8] the active operator is pressed in, and axe finds no violations', async ({
    page,
  }) => {
    await page.goto('/');
    await press(page, ['1', '2', 'plus', '3', 'times']);
    const times = page.getByRole('button', { name: 'times', exact: true });
    await expect(times).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'plus', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    // Pressed in (§4.2): moved by the shadow offset, and every shadow layer transparent
    // (Tailwind v4's shadow-none keeps the layers, so the value is not the keyword `none`).
    await expect(times).toHaveCSS('translate', '4px 4px');
    await expect(times).toHaveCSS(
      'box-shadow',
      /^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)*$/,
    );
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('[FR-23][NFR-8] the error state passes axe, including the error color contrast', async ({
    page,
  }) => {
    await page.goto('/');
    await press(page, ['7', 'divided by', '0', 'equals']);
    await expect(page.getByTestId('display-main')).toHaveText("Can't divide by zero");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('[NFR-16] JetBrains Mono 500 and 700 are self-hosted: loaded from the app, not a CDN', async ({
    page,
    baseURL,
  }) => {
    // The content type, not the status: the preview server answers a missing file with index.html
    // and 200 (SPA fallback), so a status check would pass without any font.
    const fonts = new Map<string, string>();
    page.on('response', (response) => {
      if (response.request().resourceType() === 'font') {
        fonts.set(response.url(), response.headers()['content-type'] ?? '');
      }
    });
    await page.goto('/');
    // The secondary line (weight 500) has text only after =.
    await press(page, ['1', 'plus', '2', 'equals']);
    await page.waitForLoadState('networkidle');
    expect(Object.fromEntries(fonts)).toEqual({
      [`${baseURL ?? ''}/fonts/JetBrainsMono-Medium.woff2`]: 'font/woff2',
      [`${baseURL ?? ''}/fonts/JetBrainsMono-Bold.woff2`]: 'font/woff2',
    });
  });
});
