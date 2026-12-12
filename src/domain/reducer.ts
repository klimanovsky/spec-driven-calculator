import { appendDigit, appendPoint, completeEntry, toggleSign } from './entry.ts';
import { derived, evaluate, isEmpty, type Operand, typed } from './evaluate.ts';
import type { Key, Operator } from './keys.ts';
import { type Editing, initialState, type Result, type State } from './state.ts';

/** FR-8: the operand an entry becomes; a result-derived entry is already complete. */
function complete(entry: Operand): Operand {
  switch (entry.kind) {
    case 'typed':
      return typed(completeEntry(entry.text));
    case 'derived':
      return entry;
  }
}

/**
 * FR-10: complete the entry (FR-8) and append the operator. FR-11: after an operator, replace it.
 * FR-12: on an empty expression, the first operand is 0.
 */
function pressOperator(state: Editing, op: Operator): State {
  if (!isEmpty(state.entry)) {
    return {
      ...state,
      terms: [...state.terms, { operand: complete(state.entry), op }],
      entry: typed(''),
    };
  }
  const last = state.terms.at(-1);
  if (last === undefined) return { ...state, terms: [{ operand: typed('0'), op }] };
  return { ...state, terms: [...state.terms.slice(0, -1), { ...last, op }] };
}

/** FR-4: the final result is rounded half-up to 12 significant digits. */
const RESULT_DIGITS = 12;

/**
 * FR-13: complete the entry (FR-8), evaluate, and show the result. FR-14: with no entry (an empty
 * expression, or one ending with an operator), nothing changes.
 */
function pressEquals(state: Editing): State {
  if (isEmpty(state.entry)) return state;
  const expression = { terms: state.terms, last: complete(state.entry) };
  return {
    kind: 'result',
    expression,
    value: evaluate(expression).toSignificantDigits(RESULT_DIGITS),
  };
}

/** FR-5, FR-6: typed text is edited character by character; a result-derived entry is atomic. */
function editEntry(entry: Operand, edit: (text: string) => string): Operand {
  switch (entry.kind) {
    case 'typed':
      return typed(edit(entry.text));
    case 'derived':
      return entry;
  }
}

/** SPEC §3.9, Editing row. */
function reduceEditing(state: Editing, key: Key): State {
  switch (key.type) {
    case 'digit':
      return { ...state, entry: editEntry(state.entry, (text) => appendDigit(text, key.digit)) };
    case 'point':
      return { ...state, entry: editEntry(state.entry, appendPoint) };
    case 'operator':
      return pressOperator(state, key.op);
    case 'equals':
      return pressEquals(state);
    case 'sign':
      return { ...state, entry: editEntry(state.entry, toggleSign) };
    case 'backspace':
      return state;
    case 'clear':
      return initialState;
  }
}

/**
 * SPEC §3.9, Result row. FR-15: a digit or point starts a new expression, as after AC. FR-16
 * (D-26): an operator continues from the displayed, already rounded value. FR-17: = does nothing.
 */
function reduceResult(state: Result, key: Key): State {
  switch (key.type) {
    case 'digit':
    case 'point':
      return reduce(initialState, key);
    case 'operator':
      return {
        kind: 'editing',
        terms: [{ operand: derived(state.value), op: key.op }],
        entry: typed(''),
      };
    case 'equals':
      return state;
    case 'sign':
      // FR-18 comes with Increment 5.
      return state;
    case 'backspace':
      // FR-22: a result is not something the user typed (D-11).
      return state;
    case 'clear':
      return initialState;
  }
}

/**
 * The state machine `(state, key) → state` (ADR-0004, SPEC §3.9). Keys of later increments leave
 * the state unchanged (PLAN §5). Every case is listed, with no default (ADR-0004, amended).
 */
export function reduce(state: State, key: Key): State {
  switch (state.kind) {
    case 'editing':
      return reduceEditing(state, key);
    case 'result':
      return reduceResult(state, key);
  }
}
