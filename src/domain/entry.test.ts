import { describe, expect, it } from 'vitest';
import { appendDigit, appendPoint } from './entry.ts';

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
});
