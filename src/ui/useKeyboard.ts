import { useLayoutEffect } from 'react';
import type { Key } from '../domain/keys.ts';
import { toKey } from '../domain/keymap.ts';

/**
 * Physical keys (FR-30) through the same dispatch as the buttons (NFR-20). It only maps and
 * dispatches: what a key does in each state is the reducer's job. A handled key has its default
 * prevented (FR-32), so Enter does not also press a focused button (FR-31). A layout effect, so the
 * listener is attached in the same commit that shows the calculator: a visible calculator always
 * hears keys (a passive effect can run a task later, and e2e keys pressed right after load were
 * lost). Like registering a listener in a Swing component's constructor and removing it on dispose.
 */
export function useKeyboard(dispatch: (key: Key) => void): void {
  useLayoutEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const key = toKey(event);
      if (key === null) return;
      event.preventDefault();
      dispatch(key);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dispatch]);
}
