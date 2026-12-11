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

type MultiplicativeOperator = Exclude<Operator, AdditiveOperator>;

/**
 * One entry per operator. A missing key is a compile error, so these are exhaustive without a
 * `switch` default (like an EnumMap that must be complete).
 */
const ADD: Readonly<Record<AdditiveOperator, (a: Dec, b: Dec) => Dec>> = {
  '+': (a, b) => a.plus(b),
  '−': (a, b) => a.minus(b),
};
const MULTIPLY: Readonly<Record<MultiplicativeOperator, (a: Dec, b: Dec) => Dec>> = {
  '×': (a, b) => a.times(b),
  '÷': (a, b) => a.div(b),
};

/** A run of `×` `÷` folded into one product, with the `+` or `−` before it. */
interface Group {
  readonly sign: AdditiveOperator;
  readonly product: Dec;
}

interface Pass {
  readonly closed: readonly Group[];
  readonly open: Group;
}

/**
 * Two passes (FR-2): fold each run of `×` `÷` into a product, then add and subtract the products,
 * both left to right. `+ − ×` are exact and `÷` keeps 20 significant digits (FR-3).
 */
export function evaluate({ terms, last }: Expression): Dec {
  const operandAfter = (i: number): Dec => Dec.parse(terms[i + 1]?.operand ?? last);
  const first: Group = { sign: '+', product: Dec.parse(terms[0]?.operand ?? last) };
  const pass = terms.reduce<Pass>(
    (acc, { op }, i) =>
      op === '+' || op === '−'
        ? { closed: [...acc.closed, acc.open], open: { sign: op, product: operandAfter(i) } }
        : {
            closed: acc.closed,
            open: { sign: acc.open.sign, product: MULTIPLY[op](acc.open.product, operandAfter(i)) },
          },
    { closed: [], open: first },
  );
  return [...pass.closed, pass.open].reduce(
    (total, { sign, product }) => ADD[sign](total, product),
    Dec.parse('0'),
  );
}
