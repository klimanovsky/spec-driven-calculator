import { describe, expect, it } from 'vitest';
import { DOMAIN_TEST_GLOBS, E2E_TEST_GLOBS, UI_TEST_GLOBS, unrunTestFiles } from './test-globs.ts';

describe('test globs shared by Vitest, Playwright and trace (G-3)', () => {
  it('[G-3] lists test-like files that no test project runs', () => {
    const candidates = [
      'src/ui/App.test.tsx',
      'src/ui/keymap.test.ts',
      'src/domain/reducer.test.ts',
      'src/domain/odd.test.tsx',
      'tests/props/precedence.test.ts',
      'scripts/trace.test.ts',
      'e2e/smoke.spec.ts',
      'src/ui/App.spec.tsx',
    ];
    expect(unrunTestFiles(candidates)).toEqual(['src/domain/odd.test.tsx', 'src/ui/App.spec.tsx']);
  });

  it('[G-3] keeps the domain and ui projects disjoint', () => {
    expect(DOMAIN_TEST_GLOBS.some((glob) => glob.startsWith('src/ui'))).toBe(false);
    expect(UI_TEST_GLOBS.every((glob) => glob.startsWith('src/ui/'))).toBe(true);
    expect(E2E_TEST_GLOBS).toEqual(['e2e/**/*.spec.ts']);
  });
});
