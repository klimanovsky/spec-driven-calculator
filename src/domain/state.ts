import type { Dec } from './decimal.ts';
import { type Expression, type Operand, type Term, typed } from './evaluate.ts';

/**
 * Typing: the completed terms and the entry. The entry is typed text (`typed('')` is empty) or,
 * after ⌫ removes the operator behind it, a result-derived operand (FR-20).
 */
export interface Editing {
  readonly kind: 'editing';
  readonly terms: readonly Term[];
  readonly entry: Operand;
}

/**
 * After `=` (FR-13): the evaluated expression and its value. `±` (FR-18) negates the value and
 * clears the expression, so the secondary line is empty.
 */
export interface Result {
  readonly kind: 'result';
  readonly expression: Expression | null;
  readonly value: Dec;
}

/**
 * Calculator state (ADR-0004): a discriminated union on `kind`, like a sealed interface with
 * record implementations in Java. Increment 6 adds `error`.
 */
export type State = Editing | Result;

export const initialState: State = { kind: 'editing', terms: [], entry: typed('') };
