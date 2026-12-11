/**
 * Calculator state (ADR-0004). Skeleton: only the empty Editing state exists until Increment 1
 * adds the expression tokens. Will become a discriminated union on `kind` (editing, result, error),
 * like a sealed interface with record implementations in Java.
 */
export interface State {
  readonly kind: 'editing';
}

export const initialState: State = { kind: 'editing' };
