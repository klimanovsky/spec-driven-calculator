import { reduce } from '../../src/domain/reducer.ts';
import { initialState } from '../../src/domain/state.ts';
import { view } from '../../src/domain/view.ts';
import type { Driver } from './runner.ts';

/**
 * Reducer level of the golden runner (ADR-0010): `keys.reduce(reduce, initialState) → view`, with
 * no mocks (ADR-0004). Each call starts from the initial state.
 */
export function reducerDriver(): Driver {
  let state = initialState;
  return {
    level: 'reducer',
    press: (key) => {
      state = reduce(state, key);
      return Promise.resolve();
    },
    pressPhysical: (name) =>
      Promise.reject(
        new Error(
          `The reducer level has no keyboard (key "${name}"); keyboard cases run in Playwright`,
        ),
      ),
    // The Driver contract is the two display lines only (ADR-0010); view() also returns
    // status and activeOperator (ADR-0004), which the UI level cannot read as text.
    read: () => {
      const { main, secondary } = view(state);
      return Promise.resolve({ main, secondary });
    },
  };
}
