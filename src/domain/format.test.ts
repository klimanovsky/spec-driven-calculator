import { describe, expect, it } from 'vitest';
import { Dec } from './decimal.ts';
import { formatEntry, formatResult } from './format.ts';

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

describe('formatResult', () => {
  it('[FR-28] a result in fixed notation is grouped in thousands: 1234567.5 shows 1,234,567.5', () => {
    expect(formatResult(new Dec('1234567.5'))).toBe('1,234,567.5');
  });
});
