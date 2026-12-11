import type { Dec } from './decimal.ts';
import type { Operator } from './keys.ts';

/**
 * An expression as typed: operand text kept exactly (ADR-0004). Non-empty and alternating by
 * construction, so `2 + + 3` cannot be represented.
 */
export interface Expression {
  readonly first: string;
  readonly rest: readonly { readonly op: Operator; readonly operand: string }[];
}

export function evaluate(expression: Expression): Dec {
  throw new Error(`evaluate: not implemented (${expression.first} …)`);
}
