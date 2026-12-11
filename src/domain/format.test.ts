import { describe, expect, it } from 'vitest';
import { formatEntry } from './format.ts';

describe('formatEntry', () => {
  it('[FR-27] groups the integer part in thousands: 1234 shows 1,234', () => {
    expect(formatEntry('1234')).toBe('1,234');
  });
});
