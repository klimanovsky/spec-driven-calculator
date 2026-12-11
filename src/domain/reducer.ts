import { appendDigit, appendPoint, completeEntry } from './entry.ts';
import type { Key, Operator } from './keys.ts';
import { initialState, type State } from './state.ts';

/** FR-10: complete the entry (FR-8) and append the operator. `×` `÷` wait for Increment 3. */
function pressOperator(state: State, op: Operator): State {
  if ((op === '+' || op === '−') && state.entry !== '') {
    return {
      ...state,
      terms: [...state.terms, { operand: completeEntry(state.entry), op }],
      entry: '',
    };
  }
  return state;
}

/**
 * The state machine `(state, key) → state` (ADR-0004, SPEC §3.9). Keys of later increments leave
 * the state unchanged (PLAN §5). Every case is listed, with no default (ADR-0004, amended).
 */
export function reduce(state: State, key: Key): State {
  switch (key.type) {
    case 'digit':
      return { ...state, entry: appendDigit(state.entry, key.digit) };
    case 'point':
      return { ...state, entry: appendPoint(state.entry) };
    case 'operator':
      return pressOperator(state, key.op);
    case 'equals':
    case 'sign':
    case 'backspace':
      return state;
    case 'clear':
      return initialState;
  }
}
