import { describe, expect, it } from 'vitest';
import { appendDigit, appendPoint, completeEntry } from './entry.ts';

describe('entry', () => {
  it('[FR-5] appends a digit to the entry: 1 then 0 gives 10', () => {
    expect(appendDigit('1', '0')).toBe('10');
  });

  it('[FR-5] a digit replaces an entry that is exactly 0: 0 then 5 gives 5', () => {
    expect(appendDigit('0', '5')).toBe('5');
  });

  it('[FR-5] 0 on an entry of 0 keeps a single 0: 0 then 0 gives 0', () => {
    expect(appendDigit('0', '0')).toBe('0');
  });

  it('[FR-6] a point on an empty entry gives 0.', () => {
    expect(appendPoint('')).toBe('0.');
  });

  it('[FR-6] a point after digits is appended: 5 then . gives 5.', () => {
    expect(appendPoint('5')).toBe('5.');
  });

  it('[FR-6] a point on an entry that already has one is ignored: 5. then . stays 5.', () => {
    expect(appendPoint('5.')).toBe('5.');
  });

  it('[FR-7] a 13th digit is ignored: 123456789012 then 3 stays 123456789012', () => {
    expect(appendDigit('123456789012', '3')).toBe('123456789012');
  });

  it('[FR-7] the leading 0 of an entry starting with 0. does not count: 0.00000000001 then 2 gives 0.000000000012', () => {
    expect(appendDigit('0.00000000001', '2')).toBe('0.000000000012');
  });

  it('[FR-7] the point does not count: 12345678901. then 2 gives 12345678901.2', () => {
    expect(appendDigit('12345678901.', '2')).toBe('12345678901.2');
  });

  it('[FR-8] completing an entry removes a trailing point: 5. becomes 5', () => {
    expect(completeEntry('5.')).toBe('5');
  });

  it('[FR-8] completing an entry keeps other digits as typed, including trailing zeros: 1.50 stays 1.50', () => {
    expect(completeEntry('1.50')).toBe('1.50');
  });
});
