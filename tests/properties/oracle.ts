import type { Operator } from '../../src/domain/keys.ts';

/**
 * Reference evaluator for the property tests (ADR-0010): SPEC §3.1 semantics written
 * independently of the product, with exact BigInt rationals (no floats, no decimal.js):
 *   × and ÷ before + and −, left to right (FR-2); + − × exact; each ÷ rounded half-up to 20
 *   significant digits (FR-3, D-3); the final result rounded half-up to 12 (FR-4); then the
 *   range check (FR-24). A divisor equal to zero is an error (FR-23).
 * Java analogy: a test-only BigInteger fraction class used as an oracle against BigDecimal code.
 */
export interface Rational {
  /** Numerator; the sign lives here. */
  readonly n: bigint;
  /** Denominator, always > 0, coprime with n. */
  readonly d: bigint;
}

const abs = (x: bigint): bigint => (x < 0n ? -x : x);

function gcd(a: bigint, b: bigint): bigint {
  let [x, y] = [abs(a), abs(b)];
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

export function rational(n: bigint, d = 1n): Rational {
  if (d === 0n) throw new Error('zero denominator');
  const sign = d < 0n ? -1n : 1n;
  const g = gcd(n, d) || 1n;
  return { n: (sign * n) / g, d: (sign * d) / g };
}

const add = (a: Rational, b: Rational): Rational => rational(a.n * b.d + b.n * a.d, a.d * b.d);
const neg = (a: Rational): Rational => ({ n: -a.n, d: a.d });
const mul = (a: Rational, b: Rational): Rational => rational(a.n * b.n, a.d * b.d);
const div = (a: Rational, b: Rational): Rational => rational(a.n * b.d, a.d * b.n);
const isZero = (a: Rational): boolean => a.n === 0n;
const pow10 = (k: number): Rational =>
  k >= 0 ? rational(10n ** BigInt(k)) : rational(1n, 10n ** BigInt(-k));
/** a < b, for non-negative a and b */
const lessThan = (a: Rational, b: Rational): boolean => a.n * b.d < b.n * a.d;

/** Rounds half-up (ties away from zero, like Java RoundingMode.HALF_UP) to `digits` significant digits. */
export function roundSignificant(r: Rational, digits: number): Rational {
  if (isZero(r)) return r;
  const a = r.n < 0n ? neg(r) : r;
  // k = number of integer digits: 10^(k-1) <= a < 10^k
  let k = abs(a.n).toString().length - a.d.toString().length;
  while (!lessThan(a, pow10(k))) k++;
  while (lessThan(a, pow10(k - 1))) k--;
  const scaled = mul(a, pow10(digits - k));
  const rounded = (2n * scaled.n + scaled.d) / (2n * scaled.d); // floor(scaled + 1/2)
  const result = mul(rational(rounded), pow10(k - digits));
  return r.n < 0n ? neg(result) : result;
}

/** An operand as keyed in: its digits and point exactly as typed, then `±` if negative. */
export interface TypedOperand {
  readonly text: string;
  readonly negative: boolean;
}

export interface Expression {
  readonly operands: readonly TypedOperand[];
  /** One fewer than the operands. */
  readonly operators: readonly Operator[];
}

export type Outcome =
  | { readonly kind: 'number'; readonly value: Rational }
  | { readonly kind: 'error'; readonly message: string };

/** The digits `digits` with the point `scale` places from the right: (12345n, 2) → "123.45". */
export function operandText(digits: bigint, scale: number): string {
  const text = digits.toString();
  if (scale === 0) return text;
  if (text.length > scale) return `${text.slice(0, -scale)}.${text.slice(-scale)}`;
  return `0.${'0'.repeat(scale - text.length)}${text}`;
}

export function operandValue({ text, negative }: TypedOperand): Rational {
  const [whole = '', fraction = ''] = text.split('.');
  const value = rational(BigInt(`${whole}${fraction}` || '0'), 10n ** BigInt(fraction.length));
  return negative ? neg(value) : value;
}

/** The key string for an expression in the golden notation, ending with `=`. */
export function expressionKeys({ operands, operators }: Expression): string {
  const keyed = (operand: TypedOperand): string =>
    operand.negative ? `${operand.text} ±` : operand.text;
  const [first, ...rest] = operands;
  if (first === undefined) throw new Error('an expression needs an operand');
  return [keyed(first), ...rest.flatMap((operand, i) => [operators[i] ?? '', keyed(operand)]), '=']
    .filter((token) => token !== '')
    .join(' ');
}

const LIMIT_HIGH = pow10(100);
const LIMIT_LOW = pow10(-100);

export function expectedOutcome({ operands, operators }: Expression): Outcome {
  const values = operands.map(operandValue);
  if (operators.some((op, i) => op === '÷' && isZero(values[i + 1] ?? rational(0n)))) {
    return { kind: 'error', message: "Can't divide by zero" };
  }
  // Pass 1: × and ÷ left to right inside each term. Pass 2: + and − left to right.
  const terms: Rational[] = [];
  let term = values[0] ?? rational(0n);
  operators.forEach((op, i) => {
    const value = values[i + 1] ?? rational(0n);
    if (op === '×') term = mul(term, value);
    else if (op === '÷') term = roundSignificant(div(term, value), 20);
    else {
      terms.push(term);
      term = op === '−' ? neg(value) : value;
    }
  });
  terms.push(term);
  const result = roundSignificant(terms.reduce(add, rational(0n)), 12);
  const magnitude = result.n < 0n ? neg(result) : result;
  if (!lessThan(magnitude, LIMIT_HIGH) || (!isZero(result) && lessThan(magnitude, LIMIT_LOW))) {
    return { kind: 'error', message: 'Out of range' };
  }
  return { kind: 'number', value: result };
}

// ---- Reading the display (parsing boundary for the product's output) ----

const DISPLAY_NUMBER = /^(−?)(\d{1,3}(?:,\d{3})*|\d+)(?:\.(\d*))?(?:e([+-])(\d+))?$/;

/** The value of a displayed number (FR-27/28 format with U+2212 minus), or undefined. */
export function parseDisplay(text: string): Rational | undefined {
  const match = DISPLAY_NUMBER.exec(text);
  if (match === null) return undefined;
  const [, minus = '', whole = '', fraction = '', expSign = '+', exponent = '0'] = match;
  const mantissa = rational(
    BigInt(`${whole.replaceAll(',', '')}${fraction}`),
    10n ** BigInt(fraction.length),
  );
  // The exponent is ASCII digits (regex above), so the conversion is exact.
  const scale = Number.parseInt(exponent, 10) * (expSign === '-' ? -1 : 1);
  const value = mul(mantissa, pow10(scale));
  return minus === '' ? value : neg(value);
}

/** Digits from the first non-zero digit on, in the mantissa (SPEC §2 glossary). */
export function significantDigits(text: string): number {
  const mantissa = text.split('e')[0] ?? '';
  return mantissa.replace(/[^0-9]/g, '').replace(/^0+/, '').length;
}
