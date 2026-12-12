import { describe, expect, it } from 'vitest';
import { mainLineSize } from './mainLineSize.ts';

describe('mainLineSize', () => {
  it.each<[string, string, number]>([
    ['one character', '0', 2.5],
    ['11 characters still fit at full size', '123,456,789', 2.5],
    ['15 characters shrink in proportion', '123,456,789,012', 27.5 / 15],
    ['18 characters are just above the minimum', '−999,999,999,999 ×', 27.5 / 18],
    ['the minimum is 1.5 rem: below it the line wraps', '9.99999999998e+23 × 999,999', 1.5],
  ])('[NFR-12] %s: "%s" → %f rem', (_label, text, rem) => {
    expect(mainLineSize(text)).toBeCloseTo(rem, 10);
  });

  it('[NFR-12] the empty string gets the full size', () => {
    expect(mainLineSize('')).toBe(2.5);
  });
});
