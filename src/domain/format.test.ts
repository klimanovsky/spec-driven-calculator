import { describe, expect, it } from 'vitest';
import { Dec } from './decimal.ts';
import { formatEntry, formatResult } from './format.ts';

describe('formatEntry', () => {
  it.each([
    ['-5', '−5'],
    ['-1234.50', '−1,234.50'],
    ['-0.', '−0.'],
  ])(
    '[FR-27][FR-29] a negative entry has U+2212 directly before its digits: %s shows %s',
    (entry, shown) => {
      expect(formatEntry(entry)).toBe(shown);
    },
  );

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
    expect(formatResult(Dec.parse('1234567.5'))).toBe('1,234,567.5');
  });

  it('[FR-28] trailing zeros after the point, then the point, are removed: 2.50 shows 2.5, 3.0 shows 3', () => {
    expect(formatResult(Dec.parse('2.50'))).toBe('2.5');
    expect(formatResult(Dec.parse('3.0'))).toBe('3');
  });

  it('[FR-29] a negative result is written with U+2212 directly before its digits: −1234 shows −1,234', () => {
    expect(formatResult(Dec.parse('-1234'))).toBe('−1,234');
  });

  it('[FR-28] negative zero shows as 0, without a sign', () => {
    expect(formatResult(Dec.parse('-0'))).toBe('0');
  });

  it.each([
    ['1e12', '1e+12'],
    ['9.99999999998e23', '9.99999999998e+23'],
    ['1e-7', '1e-7'],
    ['1.5e-100', '1.5e-100'],
    ['-1e12', '−1e+12'],
    ['-2.5e-7', '−2.5e-7'],
  ])(
    '[FR-28][FR-29] a result outside 10⁻⁶ ≤ |x| < 10¹² is in scientific notation: %s shows %s',
    (value, shown) => {
      expect(formatResult(Dec.parse(value))).toBe(shown);
    },
  );

  it.each([
    ['999999999999', '999,999,999,999'],
    ['0.000001', '0.000001'],
    ['-0.000001', '−0.000001'],
    ['0', '0'],
  ])(
    '[FR-28] a result at the edges of the fixed range stays in fixed notation: %s shows %s',
    (value, shown) => {
      expect(formatResult(Dec.parse(value))).toBe(shown);
    },
  );
});
