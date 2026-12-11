import { describe, expect, it } from 'vitest';
import {
  expectedOutcome,
  operandText,
  parseDisplay,
  rational,
  roundSignificant,
  significantDigits,
  type Expression,
  type TypedOperand,
} from './oracle.ts';

/**
 * The reference evaluator must itself be right, or the invariants prove nothing. It is checked
 * against values taken from the SPEC acceptance tables. Tagged D-23 (test strategy), not with the
 * FRs: these tests verify the oracle, not the product.
 */
const typed = (text: string, negative = false): TypedOperand => ({ text, negative });
const expr = (first: string, ...rest: (string | TypedOperand)[]): Expression => {
  const operands: TypedOperand[] = [typed(first)];
  const operators: Expression['operators'][number][] = [];
  for (let i = 0; i < rest.length; i += 2) {
    const op = rest[i];
    const operand = rest[i + 1];
    if (op !== '+' && op !== '−' && op !== '×' && op !== '÷') throw new Error(`bad operator`);
    operators.push(op);
    operands.push(typeof operand === 'string' ? typed(operand) : (operand ?? typed('0')));
  }
  return { operands, operators };
};

describe('reference evaluator (oracle for the property tests)', () => {
  it.each([
    [expr('2', '+', '3', '×', '4'), '14'],
    [expr('10', '−', '4', '−', '3'), '3'],
    [expr('8', '÷', '4', '÷', '2'), '1'],
    [expr('2', '×', '3', '+', '4', '×', '5'), '26'],
    [expr('0.1', '+', '0.2'), '0.3'],
    [expr('1', '÷', '3', '×', '3'), '1'],
    [expr('1', '÷', '3'), '0.333333333333'],
    [expr('2', '÷', '3'), '0.666666666667'],
    [
      { operands: [typed('2', true), typed('3')], operators: ['÷'] } satisfies Expression,
      '−0.666666666667',
    ],
    [expr('999999999999', '+', '0.5'), '1e+12'],
    [expr('999999999999', '×', '999999999999'), '9.99999999998e+23'],
  ])('[D-23] reproduces a SPEC table value: %o → %s', (expression, shown) => {
    expect(expectedOutcome(expression)).toEqual({ kind: 'number', value: parseDisplay(shown) });
  });

  it('[D-23] reports division by zero and out-of-range results like FR-23 and FR-24', () => {
    expect(expectedOutcome(expr('1', '+', '2', '÷', '0.00', '×', '3'))).toEqual({
      kind: 'error',
      message: "Can't divide by zero",
    });
    const t = '100000000000';
    const big = expr(t, '×', t, '×', t, '×', t, '×', t, '×', t, '×', t, '×', t, '×', t, '×', '10');
    expect(expectedOutcome(big)).toEqual({ kind: 'error', message: 'Out of range' });
  });

  it('[D-23] rounds half-up (away from zero) to a number of significant digits', () => {
    expect(roundSignificant(rational(25n, 10n), 1)).toEqual(rational(3n));
    expect(roundSignificant(rational(-25n, 10n), 1)).toEqual(rational(-3n));
    expect(roundSignificant(rational(1234n), 2)).toEqual(rational(1200n));
    expect(roundSignificant(rational(0n), 12)).toEqual(rational(0n));
    expect(roundSignificant(rational(1n, 3000n), 3)).toEqual(rational(333n, 1000000n));
  });

  it.each([
    ['0', rational(0n)],
    ['−999,999,999,999', rational(-999999999999n)],
    ['12,345.50', rational(1234550n, 100n)],
    ['0.000001', rational(1n, 1000000n)],
    ['1e-7', rational(1n, 10000000n)],
    ['9.99999999998e+23', rational(999999999998n * 10n ** 12n)],
    ['Out of range', undefined],
    ['1,23', undefined],
  ])('[D-23] parses the display %s as a number', (text, value) => {
    expect(parseDisplay(text)).toEqual(value);
  });

  it.each([
    ['0', 0],
    ['0.00120', 3],
    ['12,345,670', 8],
    ['−9.99999999998e+23', 12],
  ])('[D-23] counts the significant digits of %s', (text, count) => {
    expect(significantDigits(text)).toBe(count);
  });

  it.each([
    [{ digits: 5n, scale: 0 }, '5'],
    [{ digits: 12345n, scale: 2 }, '123.45'],
    [{ digits: 5n, scale: 3 }, '0.005'],
    [{ digits: 0n, scale: 2 }, '0.00'],
  ])('[D-23] writes a typed operand as it is keyed in: %o → %s', (operand, text) => {
    expect(operandText(operand.digits, operand.scale)).toBe(text);
  });
});
