import { describe, expect, it } from 'vitest';
import { formatEntry } from './format.ts';

describe('formatEntry', () => {
  it('[FR-27] groups the integer part in thousands: 1234 shows 1,234', () => {
    expect(formatEntry('1234')).toBe('1,234');
  });

  it('[FR-27] the fractional part is shown exactly as typed, not grouped: 1234.5678 shows 1,234.5678', () => {
    expect(formatEntry('1234.5678')).toBe('1,234.5678');
  });

  it.each([
    ['1234', '1,234'],
    ['12345.50', '12,345.50'],
    ['1000.', '1,000.'],
  ])('[FR-27] SPEC table: %s shows %s (trailing zeros and point kept)', (entry, shown) => {
    expect(formatEntry(entry)).toBe(shown);
  });
});
