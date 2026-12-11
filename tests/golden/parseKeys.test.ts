import { describe, expect, it } from 'vitest';
import { parseKeys } from './parseKeys.ts';

describe('parseKeys (golden key notation)', () => {
  it('[D-23] splits numbers into digit and point keys', () => {
    expect(parseKeys('12.5')).toEqual([
      { type: 'digit', digit: '1' },
      { type: 'digit', digit: '2' },
      { type: 'point' },
      { type: 'digit', digit: '5' },
    ]);
  });

  it.each([
    ['+', { type: 'operator', op: '+' }],
    ['−', { type: 'operator', op: '−' }],
    ['×', { type: 'operator', op: '×' }],
    ['÷', { type: 'operator', op: '÷' }],
    ['=', { type: 'equals' }],
    ['±', { type: 'sign' }],
    ['⌫', { type: 'backspace' }],
    ['AC', { type: 'clear' }],
  ])('[D-23] maps the symbol %s to one key', (token, key) => {
    expect(parseKeys(token)).toEqual([key]);
  });

  it('[D-23] parses a whole expression, ignoring extra spaces', () => {
    expect(parseKeys(' 2  +  3 = ')).toEqual([
      { type: 'digit', digit: '2' },
      { type: 'operator', op: '+' },
      { type: 'digit', digit: '3' },
      { type: 'equals' },
    ]);
  });

  it('[FR-25] expands the macro T to 100000000000', () => {
    expect(parseKeys('T')).toEqual(parseKeys('100000000000'));
  });

  it('[FR-25] expands the macro S to 0.000000000001', () => {
    expect(parseKeys('S')).toEqual(parseKeys('0.000000000001'));
  });

  it('[D-23] returns no keys for an empty string', () => {
    expect(parseKeys('')).toEqual([]);
  });

  it.each(['x', '1a', '-', '*'])('[D-23] rejects the unknown token %s', (token) => {
    expect(() => parseKeys(token)).toThrow(`Unknown key token "${token}"`);
  });
});
