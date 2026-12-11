/**
 * Where tests live: one list used by vitest.config.ts (which files run), scripts/trace.ts
 * (which titles count for G-3) and playwright.config.ts (testDir). Keeping one list means a test
 * that counts toward traceability is a test that runs (code review R1, PR #1).
 */
import { matchesGlob } from 'node:path';

/** Vitest project `domain` (node): domain units, golden evals, gate tests, script tests. */
export const DOMAIN_TEST_GLOBS = [
  'src/domain/**/*.test.ts',
  'tests/**/*.test.ts',
  'scripts/**/*.test.ts',
];

/** Vitest project `ui` (jsdom): components and UI helpers. */
export const UI_TEST_GLOBS = ['src/ui/**/*.test.{ts,tsx}'];

// Playwright: testDir 'e2e' with testMatch '**/*.spec.ts' (playwright.config.ts).
export const E2E_TEST_GLOBS = ['e2e/**/*.spec.ts'];

export const RUN_TEST_GLOBS = [...DOMAIN_TEST_GLOBS, ...UI_TEST_GLOBS, ...E2E_TEST_GLOBS];

/** Anything that looks like a test file, wherever it is. */
export const TEST_LIKE_GLOBS = ['{src,tests,scripts,e2e}/**/*.{test,spec}.{ts,tsx}'];

/** Test-like files that no test project would run. */
export function unrunTestFiles(candidates: readonly string[]): string[] {
  return candidates.filter((file) => !RUN_TEST_GLOBS.some((glob) => matchesGlob(file, glob)));
}
