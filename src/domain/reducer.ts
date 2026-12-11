import { appendDigit, appendPoint } from './entry.ts';
import type { Key } from './keys.ts';
import { initialState, type State } from './state.ts';

/**
 * The state machine `(state, key) → state` (ADR-0004, SPEC §3.9). Increment 1: digits and the
 * point edit the entry, AC resets (FR-19); every other key leaves the state unchanged until its
 * increment implements it (PLAN §5).
 */
export function reduce(state: State, key: Key): State {
  if (key.type === 'digit') return { ...state, entry: appendDigit(state.entry, key.digit) };
  if (key.type === 'point') return { ...state, entry: appendPoint(state.entry) };
  return key.type === 'clear' ? initialState : state;
}
