/**
 * Calculator state (ADR-0004). Increment 1: the Editing state with the entry being typed, exactly
 * as typed ('' is empty). Increment 2 adds the expression tokens; later increments make this a
 * discriminated union on `kind` (editing, result, error), like a sealed interface in Java.
 */
export interface State {
  readonly kind: 'editing';
  readonly entry: string;
}

export const initialState: State = { kind: 'editing', entry: '' };
