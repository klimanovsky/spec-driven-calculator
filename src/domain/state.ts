import type { Dec } from './decimal.ts';
import type { Expression, Term } from './evaluate.ts';

/** Typing: the completed terms and the entry being typed, exactly as typed ('' is empty). */
export interface Editing {
  readonly kind: 'editing';
  readonly terms: readonly Term[];
  readonly entry: string;
}

/** After `=` (FR-13): the evaluated expression and its value. */
export interface Result {
  readonly kind: 'result';
  readonly expression: Expression;
  readonly value: Dec;
}

/**
 * Calculator state (ADR-0004): a discriminated union on `kind`, like a sealed interface with
 * record implementations in Java. Increment 6 adds `error`.
 */
export type State = Editing | Result;

export const initialState: State = { kind: 'editing', terms: [], entry: '' };
