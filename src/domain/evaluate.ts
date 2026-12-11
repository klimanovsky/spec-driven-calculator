import { Dec } from './decimal.ts';
import type { Operator } from './keys.ts';

/** `+` and `−`, applied after `×` and `÷` (FR-2). */
export type AdditiveOperator = Extract<Operator, '+' | '−'>;

/** A completed operand (text exactly as typed, ADR-0004) and the operator after it. */
export interface Term {
  readonly operand: string;
  readonly op: Operator;
}

/**
 * An expression ready to evaluate: completed terms, then the last operand. `2 + 3` is
 * `{ terms: [{ operand: '2', op: '+' }], last: '3' }`. Non-empty and alternating by construction.
 */
export interface Expression {
  readonly terms: readonly Term[];
  readonly last: string;
}

/**
 * One entry per operator. A missing key is a compile error, so this is exhaustive without a
 * `switch` default that coverage could never reach (like an EnumMap that must be complete).
 */
const APPLY: Readonly<Record<Operator, (a: Dec, b: Dec) => Dec>> = {
  '+': (a, b) => a.plus(b),
  '−': (a, b) => a.minus(b),
  '×': (a, b) => {
    throw new Error(`×: not implemented (${a.toFixed()}, ${b.toFixed()})`);
  },
  '÷': (a, b) => {
    throw new Error(`÷: not implemented (${a.toFixed()}, ${b.toFixed()})`);
  },
};

interface Pending {
  readonly total: Dec;
  readonly op: Operator;
}

/** Left to right (FR-2), exact decimals (FR-3). */
export function evaluate({ terms, last }: Expression): Dec {
  const [first, ...others] = terms;
  if (first === undefined) return Dec.parse(last);
  const pending = others.reduce<Pending>(
    (acc, term) => ({ total: APPLY[acc.op](acc.total, Dec.parse(term.operand)), op: term.op }),
    { total: Dec.parse(first.operand), op: first.op },
  );
  return APPLY[pending.op](pending.total, Dec.parse(last));
}
