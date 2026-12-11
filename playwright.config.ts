import { defineConfig, devices } from '@playwright/test';

// https://playwright.dev/docs/test-configuration — webServer uses `url`, not the deprecated `port`
// (https://playwright.dev/docs/test-webserver). Light and dark projects per NFR-11 / G-5.
const PORT = 4173;
const baseURL = `http://localhost:${String(PORT)}`;
const isCI = process.env.CI !== undefined;

export default defineConfig({
  testDir: 'e2e',
  // Same match as E2E_TEST_GLOBS in scripts/test-globs.ts (the default would also run *.test.ts).
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['html', { open: 'never' }], ['github']] : [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium-light', use: { ...devices['Desktop Chrome'], colorScheme: 'light' } },
    { name: 'chromium-dark', use: { ...devices['Desktop Chrome'], colorScheme: 'dark' } },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --port ${String(PORT)} --strictPort`,
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
