import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';
// One list of test locations for Vitest and `pnpm trace` (G-3), so counted tests are run tests.
import { DOMAIN_TEST_GLOBS, UI_TEST_GLOBS } from './scripts/test-globs.ts';

// Vitest 5: inline `test.projects` (https://vitest.dev/guide/projects); coverage is global and
// configured at the root (https://vitest.dev/config/coverage). Thresholds per QUALITY-GATES §2 (G-2).
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'domain',
            environment: 'node',
            include: DOMAIN_TEST_GLOBS,
          },
        },
        {
          extends: true,
          test: {
            name: 'ui',
            environment: 'jsdom',
            include: UI_TEST_GLOBS,
            setupFiles: ['tests/setup/ui.ts'],
          },
        },
      ],
      coverage: {
        provider: 'v8',
        include: ['src/**'],
        exclude: ['src/main.tsx', 'src/**/*.test.{ts,tsx}'],
        thresholds: {
          lines: 90,
          branches: 90,
          functions: 90,
          statements: 90,
          'src/domain/**': { lines: 100, branches: 100, functions: 100, statements: 100 },
        },
      },
    },
  }),
);
