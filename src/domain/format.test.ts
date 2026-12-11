import { describe, expect, it } from 'vitest';
import { formatEntry } from './format.ts';

describe('formatEntry', () => {
  it('[FR-27] groups the integer part in thousands: 1234 shows 1,234', () => {
    expect(formatEntry('1234')).toBe('1,234');
  });

  it('[FR-27] the fractional part is shown exactly as typed, not grouped: 1234.5678 shows 1,234.5678', () => {
    expect(formatEntry('1234.5678')).toBe('1,234.5678');
  });
});
