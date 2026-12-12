import { describe, expect, it } from 'vitest';
import { Dec } from './decimal.ts';
import { derived, evaluate, operandValue, type Term, typed } from './evaluate.ts';

describe('evaluate', () => {
  it('[FR-1][FR-3] adds two typed decimals exactly: 0.1 + 0.2 = 0.3', () => {
    const result = evaluate({ terms: [{ operand: typed('0.1'), op: '+' }], last: typed('0.2') });

    expect(result.toFixed()).toBe('0.3');
  });

  it('[FR-1][FR-3] subtracts two typed decimals exactly: 0.3 − 0.1 = 0.2', () => {
    const result = evaluate({ terms: [{ operand: typed('0.3'), op: '−' }], last: typed('0.1') });

    expect(result.toFixed()).toBe('0.2');
  });

  it('[FR-2] applies operators of equal precedence left to right: 10 − 4 − 3 = 3', () => {
    const result = evaluate({
      terms: [
        { operand: typed('10'), op: '−' },
        { operand: typed('4'), op: '−' },
      ],
      last: typed('3'),
    });

    expect(result.toFixed()).toBe('3');
  });

  it('[FR-13] an expression with a single operand evaluates to that operand: 5 = 5', () => {
    const result = evaluate({ terms: [], last: typed('5') });

    expect(result.toFixed()).toBe('5');
  });

  it('[FR-3] + and − never round, even past 20 significant digits: 0.000000000001 + 100000000000 − 100000000000 = 0.000000000001', () => {
    const result = evaluate({
      terms: [
        { operand: typed('0.000000000001'), op: '+' },
        { operand: typed('100000000000'), op: '−' },
      ],
      last: typed('100000000000'),
    });

    expect(result.toFixed()).toBe('0.000000000001');
  });

  it('[FR-3] a sum with 24 significant digits is exact: 100000000000 + 0.499999999995 = 100000000000.499999999995', () => {
    const result = evaluate({
      terms: [{ operand: typed('100000000000'), op: '+' }],
      last: typed('0.499999999995'),
    });

    expect(result.toFixed()).toBe('100000000000.499999999995');
  });

  it('[FR-1][FR-3] multiplies typed decimals exactly: 1.5 × 4 = 6', () => {
    const result = evaluate({ terms: [{ operand: typed('1.5'), op: '×' }], last: typed('4') });

    expect(result.toFixed()).toBe('6');
  });

  it('[FR-1][FR-3] divides to 20 significant digits, rounded half-up: 2 ÷ 3 = 0.66666666666666666667', () => {
    const result = evaluate({ terms: [{ operand: typed('2'), op: '÷' }], last: typed('3') });

    expect(result.toFixed()).toBe('0.66666666666666666667');
  });

  it.each<[string, string, readonly Term[], string]>([
    [
      '2 + 3 × 4',
      '14',
      [
        { operand: typed('2'), op: '+' },
        { operand: typed('3'), op: '×' },
      ],
      '4',
    ],
    [
      '2 × 3 + 4 × 5',
      '26',
      [
        { operand: typed('2'), op: '×' },
        { operand: typed('3'), op: '+' },
        { operand: typed('4'), op: '×' },
      ],
      '5',
    ],
    [
      '10 − 8 ÷ 4',
      '8',
      [
        { operand: typed('10'), op: '−' },
        { operand: typed('8'), op: '÷' },
      ],
      '4',
    ],
  ])('[FR-2] × and ÷ bind before + and −: %s = %s', (_label, expected, terms, last) => {
    expect(evaluate({ terms, last: typed(last) }).toFixed()).toBe(expected);
  });

  it('[FR-3] × after ÷ stays exact: 2 ÷ 3 × 3 = 2.00000000000000000001', () => {
    const result = evaluate({
      terms: [
        { operand: typed('2'), op: '÷' },
        { operand: typed('3'), op: '×' },
      ],
      last: typed('3'),
    });

    expect(result.toFixed()).toBe('2.00000000000000000001');
  });

  it('[FR-3] ÷ rounds an exact tie up at 20 digits: 1 ÷ 536870912 = 0.0000000018626451492309570313', () => {
    const result = evaluate({
      terms: [{ operand: typed('1'), op: '÷' }],
      last: typed('536870912'),
    });

    expect(result.toFixed()).toBe('0.0000000018626451492309570313');
  });

  it('[FR-8] a typed operand is worth its text: 12.50 is 12.5', () => {
    expect(operandValue(typed('12.50')).toFixed()).toBe('12.5');
  });

  it('[FR-16][D-26] a result-derived operand is worth its value as it is, never re-parsed or rounded', () => {
    const value = Dec.parse('0.33333333333333333333');
    expect(operandValue(derived(value))).toBe(value);
  });
});
