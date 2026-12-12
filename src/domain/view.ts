import { type Expression, isEmpty, type Operand, type Term } from './evaluate.ts';
import { formatEntry, formatResult } from './format.ts';
import type { Operator } from './keys.ts';
import type { ErrorReason, State } from './state.ts';

/** The display state (FR-26); the UI styles the Error message with the `error` token (§4.2). */
export type DisplayStatus = State['kind'];

/** What the display shows (FR-26, ADR-0004). */
export interface DisplayModel {
  readonly main: string;
  readonly secondary: string;
  readonly status: DisplayStatus;
  /** NFR-26: the operator the Editing expression ends with; null otherwise. */
  readonly activeOperator: Operator | null;
}

/** A typed operand as typed (FR-27); a result-derived one in the result format (FR-28). */
function operandText(operand: Operand): string {
  switch (operand.kind) {
    case 'typed':
      return formatEntry(operand.text);
    case 'derived':
      return formatResult(operand.value);
  }
}

/** Each operand followed by its operator. */
function termParts(terms: readonly Term[]): string[] {
  return terms.flatMap((term) => [operandText(term.operand), term.op]);
}

/** Joined with one space on each side of every operator (FR-29). */
function expressionText(terms: readonly Term[], last: Operand): string {
  return [...termParts(terms), operandText(last)].join(' ');
}

/** FR-13, FR-23, FR-24: an evaluated expression followed by ` =`, for the secondary line. */
function evaluatedText({ terms, last }: Expression): string {
  return `${expressionText(terms, last)} =`;
}

/** FR-26 Editing: the expression so far, or 0 when it is empty. */
function editingText(terms: readonly Term[], entry: Operand): string {
  if (!isEmpty(entry)) return expressionText(terms, entry);
  return terms.length === 0 ? '0' : termParts(terms).join(' ');
}

/** NFR-26: the last operator when no operand follows it yet. */
function activeOperator(terms: readonly Term[], entry: Operand): Operator | null {
  const last = terms.at(-1);
  return last !== undefined && isEmpty(entry) ? last.op : null;
}

/** FR-23, FR-24: the error messages. A Record keyed by the union, so a new reason must get one. */
const ERROR_MESSAGES: Readonly<Record<ErrorReason, string>> = {
  'divide-by-zero': "Can't divide by zero",
  'out-of-range': 'Out of range',
};

/**
 * The only place display strings are built (ADR-0004). FR-26: Editing shows the expression so far
 * (0 when it is empty) and an empty secondary line; Result shows the value (FR-28) and the
 * evaluated expression followed by ` =` (FR-13); Error shows the message and the expression
 * followed by ` =`. Only Editing has an active operator (NFR-26).
 */
export function view(state: State): DisplayModel {
  switch (state.kind) {
    case 'editing':
      return {
        main: editingText(state.terms, state.entry),
        secondary: '',
        status: 'editing',
        activeOperator: activeOperator(state.terms, state.entry),
      };
    case 'result':
      return {
        main: formatResult(state.value),
        secondary: state.expression === null ? '' : evaluatedText(state.expression),
        status: 'result',
        activeOperator: null,
      };
    case 'error':
      return {
        main: ERROR_MESSAGES[state.reason],
        secondary: evaluatedText(state.expression),
        status: 'error',
        activeOperator: null,
      };
  }
}
