import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Page background tokens from SPEC §4.2: the clearest single sign of which scheme is active. */
const PAGE_BG = { light: 'rgb(246, 243, 241)', dark: 'rgb(24, 24, 27)' } as const;

/** Auto-retrying check of the computed page background (toHaveCSS reads getComputedStyle). */
/** The visible target of a position: its label (the mark), as a pointer user clicks it. */
function position(page: Page, name: string) {
  return page.locator('label', { has: page.getByRole('radio', { name }) });
}

async function expectPageBackground(page: Page, color: string): Promise<void> {
  await expect(page.getByRole('main')).toHaveCSS('background-color', color);
}

test.describe('theme switch', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('status', { name: 'Display' })).toBeVisible();
  });

  test('[NFR-11][NFR-27] System, the default, follows the emulated color scheme', async ({
    page,
  }, testInfo) => {
    await expect(page.getByRole('radio', { name: 'System' })).toBeChecked();
    const scheme = testInfo.project.use.colorScheme === 'dark' ? 'dark' : 'light';
    await expectPageBackground(page, PAGE_BG[scheme]);
  });

  for (const theme of ['Light', 'Dark'] as const) {
    test(`[NFR-27][NFR-8] ${theme} overrides the emulated scheme, survives a reload, axe finds no violations`, async ({
      page,
    }) => {
      const expected = theme === 'Light' ? PAGE_BG.light : PAGE_BG.dark;
      await position(page, theme).click();
      await expect(page.getByRole('radio', { name: theme })).toBeChecked();
      await expectPageBackground(page, expected);

      await page.reload();
      await expect(page.getByRole('radio', { name: theme })).toBeChecked();
      await expectPageBackground(page, expected);

      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('[NFR-27] arrow keys move the choice and the calculator still hears digits', async ({
    page,
  }) => {
    await position(page, 'System').click();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
    await expectPageBackground(page, PAGE_BG.dark);
    await page.keyboard.type('42');
    await expect(page.getByTestId('display-main')).toHaveText('42');
  });

  test('[NFR-27][D-30] slider sizes follow the design: 86 × 34 px track, knob centred for System', async ({
    page,
  }) => {
    const track = await page.getByTestId('theme-track').boundingBox();
    expect(track?.width).toBe(86);
    expect(track?.height).toBe(34);
    const knob = page.getByTestId('theme-knob');
    expect((await knob.boundingBox())?.width).toBe(26);
    await expect(knob).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 26, 0)');
  });
});
