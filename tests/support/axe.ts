import axe from 'axe-core';

/**
 * Runs axe-core on a rendered container and returns the violations (ADR-0007, NFR-8).
 * `color-contrast` is off because jsdom cannot compute styles; e2e checks contrast in a real browser.
 */
export async function axeViolations(container: Element): Promise<axe.Result[]> {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  return results.violations;
}
