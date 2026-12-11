import { Dec } from './decimal.ts';
import type { Operator } from './keys.ts';

/** The operators evaluate handles in Increment 2. Widened to `Operator` with `×` `÷` in Increment 3. */
export type AdditiveOperator = Extract<Operator, '+' | '−'>;

/**
 * An expression as typed: operand text kept exactly (ADR-0004). Non-empty and alternating by
 * construction, so `2 + + 3` cannot be represented.
 */
export interface Expression {
  readonly first: string;
  readonly rest: readonly { readonly op: AdditiveOperator; readonly operand: string }[];
}

/**
 * One entry per operator. A missing key is a compile error, so this is exhaustive without a
 * `switch` default that coverage could never reach (like an EnumMap that must be complete).
 */
const APPLY: Readonly<Record<AdditiveOperator, (a: Dec, b: Dec) => Dec>> = {
  '+': (a, b) => a.plus(b),
  '−': (a, b) => a.minus(b),
};

export function evaluate(expression: Expression): Dec {
  return expression.rest.reduce(
    (total, { op, operand }) => APPLY[op](total, new Dec(operand)),
    new Dec(expression.first),
  );
}
