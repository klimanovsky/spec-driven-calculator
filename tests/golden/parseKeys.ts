import type { Digit, Key, Operator } from '../../src/domain/keys.ts';

/**
 * Turns a key string from a SPEC acceptance table into Keys (ADR-0007).
 * Tokens are separated by spaces: numbers (`12.5` → digit and point keys), `+ − × ÷ = ± ⌫ AC`,
 * and the FR-25 macros `T` (100000000000, 10¹¹) and `S` (0.000000000001, 10⁻¹²).
 */
const MACROS: Readonly<Record<string, string>> = {
  T: '100000000000',
  S: '0.000000000001',
};

const SINGLE: Readonly<Record<string, Key>> = {
  '=': { type: 'equals' },
  '±': { type: 'sign' },
  '⌫': { type: 'backspace' },
  AC: { type: 'clear' },
};

const OPERATORS: readonly Operator[] = ['+', '−', '×', '÷'];
const DIGITS: readonly Digit[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function isOperator(token: string): token is Operator {
  return OPERATORS.some((op) => op === token);
}

function numberKeys(token: string): Key[] {
  if (!/^[0-9.]+$/.test(token)) {
    throw new Error(`Unknown key token "${token}"`);
  }
  // The token is ASCII digits and points only, so matching one character at a time is safe.
  return (token.match(/[0-9.]/g) ?? []).map((char): Key => {
    const digit = DIGITS.find((d) => d === char);
    return digit === undefined ? { type: 'point' } : { type: 'digit', digit };
  });
}

export function parseKeys(keys: string): Key[] {
  return keys
    .split(/\s+/)
    .filter((token) => token !== '')
    .flatMap((token): Key[] => {
      const single = SINGLE[token];
      if (single !== undefined) return [single];
      if (isOperator(token)) return [{ type: 'operator', op: token }];
      return numberKeys(MACROS[token] ?? token);
    });
}
