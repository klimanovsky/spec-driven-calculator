import type { Term } from './evaluate.ts';
import { formatEntry, formatResult } from './format.ts';
import type { State } from './state.ts';

/** What the display shows (FR-26). ADR-0004 adds `status` and `activeOperator` in later increments. */
export interface DisplayModel {
  readonly main: string;
  readonly secondary: string;
}

/** Operands as typed (FR-27), operators with one space on each side (FR-29). */
function expressionText(terms: readonly Term[], last: string): string {
  return [...terms.flatMap((term) => [formatEntry(term.operand), term.op]), formatEntry(last)].join(
    ' ',
  );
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
      return {
        main: formatResult(state.value),
        secondary: `${expressionText(state.expression.terms, state.expression.last)} =`,
      };
  }
}
