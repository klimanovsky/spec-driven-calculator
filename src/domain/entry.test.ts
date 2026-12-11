import { describe, expect, it } from 'vitest';
import { appendDigit } from './entry.ts';

describe('entry', () => {
  it('[FR-5] appends a digit to the entry: 1 then 0 gives 10', () => {
    expect(appendDigit('1', '0')).toBe('10');
  });
});
