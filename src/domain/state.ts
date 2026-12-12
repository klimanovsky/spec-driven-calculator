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

/** Why `=` failed: a zero divisor (FR-23) or a final result out of range (FR-24). */
export type ErrorReason = 'divide-by-zero' | 'out-of-range';

/**
 * After a failed `=` (FR-23, FR-24): the completed expression for the secondary line, and the
 * Editing state exactly as it was before `=`, which ⌫ returns to (FR-25, author's decision
 * 2026-12-12: `5 ÷ 0. = ⌫` shows `5 ÷ 0.`). Named ErrorState so it doesn't shadow the built-in
 * `Error`.
 */
export interface ErrorState {
  readonly kind: 'error';
  readonly reason: ErrorReason;
  readonly expression: Expression;
  readonly before: Editing;
}

/**
 * Calculator state (ADR-0004): a discriminated union on `kind`, like a sealed interface with
 * record implementations in Java.
 */
export type State = Editing | Result | ErrorState;

export const initialState: State = { kind: 'editing', terms: [], entry: typed('') };
