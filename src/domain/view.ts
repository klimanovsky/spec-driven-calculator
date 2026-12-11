import { formatEntry } from './format.ts';
import type { State } from './state.ts';

/** What the display shows (FR-26). ADR-0004 adds `status` and `activeOperator` in later increments. */
export interface DisplayModel {
  readonly main: string;
  readonly secondary: string;
}

/**
 * The only place display strings are built (ADR-0004). FR-26 Editing: the main line shows the
 * entry (0 when it is empty); the secondary line is empty.
 */
export function view(state: State): DisplayModel {
  switch (state.kind) {
    case 'editing':
      return { main: state.entry === '' ? '0' : formatEntry(state.entry), secondary: '' };
    case 'result':
      throw new Error(`view(result): not implemented (${state.value.toString()})`);
  }
}
