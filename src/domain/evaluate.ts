import { Dec } from './decimal.ts';
import type { Operator } from './keys.ts';

/** `+` and `−`, applied after `×` and `÷` (FR-2). */
type AdditiveOperator = Extract<Operator, '+' | '−'>;
type MultiplicativeOperator = Exclude<Operator, AdditiveOperator>;

/** The runtime check for AdditiveOperator; in the false branch `op` narrows to `×` or `÷`. */
function isAdditive(op: Operator): op is AdditiveOperator {
  return op === '+' || op === '−';
}

/**
 * A completed operand (ADR-0004, amended): text exactly as typed (FR-8, FR-27), or a value derived
 * from a previous result (FR-16, D-26), which is atomic and never edited digit by digit. A
 * discriminated union on `kind`, like a sealed interface with two records in Java.
 */
export type Operand =
  | { readonly kind: 'typed'; readonly text: string }
  | { readonly kind: 'derived'; readonly value: Dec };

export function typed(text: string): Operand {
  return { kind: 'typed', text };
}

export function derived(value: Dec): Operand {
  return { kind: 'derived', value };
}

/** The empty entry: typed text with no characters (ADR-0004). */
export function isEmpty(operand: Operand): boolean {
  return operand.kind === 'typed' && operand.text === '';
}

/** The value of an operand: typed text is parsed, a result-derived value is used as it is. */
export function operandValue(operand: Operand): Dec {
  switch (operand.kind) {
    case 'typed':
      return Dec.parse(operand.text);
    case 'derived':
      return operand.value;
  }
}

/** A completed operand and the operator after it. */
export interface Term {
  readonly operand: Operand;
  readonly op: Operator;
}

/**
 * An expression ready to evaluate: completed terms, then the last operand. `2 + 3` is
 * `{ terms: [{ operand: typed('2'), op: '+' }], last: typed('3') }`. Alternating by construction.
 * `last` is never the empty entry `typed('')`: `pressEquals` checks `isEmpty` and calls `complete`
 * first (FR-14). Any other code that builds an Expression must do the same.
 */
export interface Expression {
  readonly terms: readonly Term[];
  readonly last: Operand;
}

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

/** One operator and the operand after it: `+ −` start a new group, `× ÷` extend the open one. */
function step(pass: Pass, op: Operator, operand: Dec): Pass {
  if (isAdditive(op)) {
    return { closed: [...pass.closed, pass.open], open: { sign: op, product: operand } };
  }
  return {
    closed: pass.closed,
    open: { ...pass.open, product: MULTIPLY[op](pass.open.product, operand) },
  };
}

/** The operand right after term `i`: the next term's operand, or `last` after the final term. */
function operandAfter({ terms, last }: Expression, i: number): Operand {
  return terms[i + 1]?.operand ?? last;
}

/**
 * FR-23: true when any `÷` has a zero divisor, wherever it is in the expression. Checked before
 * evaluating, so `Dec.div` never divides by zero.
 */
export function hasZeroDivisor(expression: Expression): boolean {
  return expression.terms.some(
    (term, i) => term.op === '÷' && operandValue(operandAfter(expression, i)).isZero(),
  );
}

/**
 * Two passes (FR-2): fold each run of `×` `÷` into a product, then add and subtract the products,
 * both left to right. `+ − ×` are exact and `÷` keeps 20 significant digits (FR-3).
 */
export function evaluate(expression: Expression): Dec {
  const { terms, last } = expression;
  const head = terms[0];
  const first: Group = {
    sign: '+',
    product: operandValue(head === undefined ? last : head.operand),
  };
  const pass = terms.reduce<Pass>(
    (acc, { op }, i) => step(acc, op, operandValue(operandAfter(expression, i))),
    {
      closed: [],
      open: first,
    },
  );
  return [...pass.closed, pass.open].reduce(
    (total, { sign, product }) => ADD[sign](total, product),
    Dec.parse('0'),
  );
}
