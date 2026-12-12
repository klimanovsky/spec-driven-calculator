import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { acceptanceRows } from '../tests/golden/acceptance.ts';
import {
  buttonName,
  caseTitle,
  type Driver,
  expectedOf,
  parsePlanIncrements,
  parseScope,
  runCase,
  selectCases,
} from '../tests/golden/runner.ts';

/**
 * Golden cases at the UI level (ADR-0007, ADR-0010): the same runner as the reducer level, driving
 * the production build through real buttons (by their NFR-2 accessible names) and the keyboard
 * (FR-30). `pnpm test:e2e` replays the `e2e` cases of started increments in light and dark;
 * `pnpm evals` sets GOLDEN_SCOPE=all.
 *
 * Display contract for the UI (ADR-0010): the main line has data-testid="display-main" and the
 * secondary line data-testid="display-secondary". Test ids, because the main line's role changes
 * from status to alert in the Error state (NFR-3) and the secondary line has no role.
 */
const cases = selectCases(acceptanceRows, {
  level: 'ui',
  scope: parseScope(process.env.GOLDEN_SCOPE),
  started: parsePlanIncrements(readFileSync(new URL('../docs/PLAN.md', import.meta.url), 'utf8'))
    .started,
});

/** Fails at once with a clear message when the UI lacks an element (no 30 s auto-wait). */
async function present(locator: ReturnType<Page['getByRole']>, what: string) {
  if ((await locator.count()) === 0) throw new Error(`The UI has no ${what}`);
  return locator;
}

function uiDriver(page: Page): Driver {
  const line = async (testId: string): Promise<string> => {
    const element = await present(page.getByTestId(testId), `element with data-testid="${testId}"`);
    return (await element.textContent()) ?? '';
  };
  return {
    level: 'ui',
    press: async (key) => {
      const name = buttonName(key);
      const button = page.getByRole('button', { name, exact: true });
      await (await present(button, `button named "${name}" (NFR-2)`)).click();
    },
    pressPhysical: (name) => page.keyboard.press(name),
    read: async () => ({
      main: await line('display-main'),
      secondary: await line('display-secondary'),
    }),
  };
}

test.describe('golden cases (UI level)', () => {
  for (const row of cases) {
    test(caseTitle(row), async ({ page }) => {
      await page.goto('/');
      // A user types only once the calculator is shown; physical keys have no element to wait for.
      await expect(page.getByTestId('display-main')).toBeVisible();
      expect(await runCase(uiDriver(page), row)).toEqual(expectedOf(row));
    });
  }
});
