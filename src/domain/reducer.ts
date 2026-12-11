import type { Key } from './keys.ts';
import { initialState, type State } from './state.ts';

/**
 * The state machine `(state, key) → state` (ADR-0004, SPEC §3.9). Skeleton: AC resets (FR-19);
 * every other key leaves the state unchanged until its increment implements it (PLAN §5).
 */
export function reduce(state: State, key: Key): State {
  return key.type === 'clear' ? initialState : state;
}
