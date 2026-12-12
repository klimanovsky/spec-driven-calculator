import { describe, expect, it } from 'vitest';
import { appendDigit, appendPoint, completeEntry, toggleSign } from './entry.ts';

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

  it.each([
    ['5', '-5'],
    ['-5', '5'],
    ['12.50', '-12.50'],
  ])('[FR-9] ± flips the sign of the entry: %s gives %s', (entry, toggled) => {
    expect(toggleSign(entry)).toBe(toggled);
  });

  it.each(['', '0', '0.', '0.00'])(
    '[FR-9] ± does nothing on an empty entry or one whose value is zero: "%s"',
    (entry) => {
      expect(toggleSign(entry)).toBe(entry);
    },
  );

  it('[FR-5] a digit replaces an entry that is exactly −0: −0 then 5 gives −5', () => {
    expect(appendDigit('-0', '5')).toBe('-5');
  });

  it('[FR-7] the sign does not count: −12345678901 then 2 gives −123456789012', () => {
    expect(appendDigit('-12345678901', '2')).toBe('-123456789012');
  });

  it('[FR-7] the leading 0 of an entry starting with −0. does not count: −0.00000000001 then 2 gives −0.000000000012', () => {
    expect(appendDigit('-0.00000000001', '2')).toBe('-0.000000000012');
  });

  it.each([
    ['-0.', '0'],
    ['-0.00', '0.00'],
    ['-0', '0'],
  ])(
    '[FR-8] completing an entry whose value is zero drops the minus sign: %s becomes %s',
    (entry, operand) => {
      expect(completeEntry(entry)).toBe(operand);
    },
  );

  it('[FR-8] completing a non-zero negative entry keeps the sign: −0.50 stays −0.50', () => {
    expect(completeEntry('-0.50')).toBe('-0.50');
  });
});
