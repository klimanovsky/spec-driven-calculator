// Setup for the `ui` (jsdom) Vitest project: jest-dom matchers and RTL cleanup.
// RTL only auto-cleans when Vitest globals are on; they are off here, so clean up explicitly.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
