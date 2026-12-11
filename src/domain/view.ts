import type { Term } from './evaluate.ts';
import { formatEntry, formatResult } from './format.ts';
import type { State } from './state.ts';

/** What the display shows (FR-26). ADR-0004 adds `status` and `activeOperator` in later increments. */
export interface DisplayModel {
  readonly main: string;
  readonly secondary: string;
}

/** Operands as typed (FR-27), each followed by its operator. */
function termParts(terms: readonly Term[]): string[] {
  return terms.flatMap((term) => [formatEntry(term.operand), term.op]);
}

/** Joined with one space on each side of every operator (FR-29). */
function expressionText(terms: readonly Term[], last: string): string {
  return [...termParts(terms), formatEntry(last)].join(' ');
}

/** FR-26 Editing: the expression so far, or 0 when it is empty. */
function editingText(terms: readonly Term[], entry: string): string {
  if (entry !== '') return expressionText(terms, entry);
  return terms.length === 0 ? '0' : termParts(terms).join(' ');
}

/**
 * The only place display strings are built (ADR-0004). FR-26: Editing shows the expression so far
 * (0 when it is empty) and an empty secondary line; Result shows the value (FR-28) and the
 * evaluated expression followed by ` =` (FR-13).
 */
export function view(state: State): DisplayModel {
  switch (state.kind) {
    case 'editing':
      return { main: editingText(state.terms, state.entry), secondary: '' };
    case 'result':
      return {
        main: formatResult(state.value),
        secondary: `${expressionText(state.expression.terms, state.expression.last)} =`,
      };
  }
}
