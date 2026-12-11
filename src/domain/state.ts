import type { Term } from './evaluate.ts';

/**
 * Calculator state (ADR-0004). Editing: the completed terms (operand and the operator after it)
 * and the entry being typed, exactly as typed ('' is empty). Later increments make this a
 * discriminated union on `kind` (editing, result, error), like a sealed interface in Java.
 */
export interface State {
  readonly kind: 'editing';
  readonly terms: readonly Term[];
  readonly entry: string;
}

export const initialState: State = { kind: 'editing', terms: [], entry: '' };
