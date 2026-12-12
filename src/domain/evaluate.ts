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
 * A completed operand: text exactly as typed (ADR-0004), or a result-derived value (FR-16, D-26)
 * that is atomic and never edited digit by digit. Told apart with `typeof`, like a Java
 * `instanceof` pattern over two record types.
 */
export type Operand = string | Dec;

/** The value of an operand: typed text is parsed, a result-derived value is used as it is. */
export function operandValue(operand: Operand): Dec {
  return typeof operand === 'string' ? Dec.parse(operand) : operand;
}

/** A completed operand and the operator after it. */
export interface Term {
  readonly operand: Operand;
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

/**
 * Two passes (FR-2): fold each run of `×` `÷` into a product, then add and subtract the products,
 * both left to right. `+ − ×` are exact and `÷` keeps 20 significant digits (FR-3).
 */
export function evaluate({ terms, last }: Expression): Dec {
  const operandAfter = (i: number): Dec => operandValue(terms[i + 1]?.operand ?? last);
  const first: Group = { sign: '+', product: operandValue(terms[0]?.operand ?? last) };
  const pass = terms.reduce<Pass>((acc, { op }, i) => step(acc, op, operandAfter(i)), {
    closed: [],
    open: first,
  });
  return [...pass.closed, pass.open].reduce(
    (total, { sign, product }) => ADD[sign](total, product),
    Dec.parse('0'),
  );
}
