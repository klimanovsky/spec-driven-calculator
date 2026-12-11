import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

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
            include: [
              'src/domain/**/*.test.ts',
              'tests/golden/**/*.test.ts',
              'tests/lint/**/*.test.ts',
              'scripts/**/*.test.ts',
            ],
          },
        },
        {
          extends: true,
          test: {
            name: 'ui',
            environment: 'jsdom',
            include: ['src/ui/**/*.test.tsx'],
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
