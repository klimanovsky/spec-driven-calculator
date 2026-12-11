import type { State } from './state.ts';

/** What the display shows (FR-26). ADR-0004 adds `status` and `activeOperator` in later increments. */
export interface DisplayModel {
  readonly main: string;
  readonly secondary: string;
}

const DISPLAY: Readonly<Record<State['kind'], DisplayModel>> = {
  // FR-26 Editing: an empty expression shows 0; the secondary line is empty.
  editing: { main: '0', secondary: '' },
};

/** The only place display strings are built (ADR-0004). Skeleton until Increment 1. */
export function view(state: State): DisplayModel {
  return DISPLAY[state.kind];
}
