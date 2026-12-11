import { describe, expect, it } from 'vitest';

// GATE-VALIDATION (throwaway): a deliberately failing test. Type-correct and lint-clean.
describe('gate validation', () => {
  it('[FR-26] fails on purpose', () => {
    expect(1 + 1).toBe(3);
  });
});
