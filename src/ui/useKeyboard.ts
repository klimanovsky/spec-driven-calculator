import { useEffect } from 'react';
import type { Key } from '../domain/keys.ts';
import { toKey } from '../domain/keymap.ts';

/**
 * Physical keys (FR-30) through the same dispatch as the buttons (NFR-20). It only maps and
 * dispatches: what a key does in each state is the reducer's job. A handled key has its default
 * prevented (FR-32), so Enter does not also press a focused button (FR-31). Like registering a
 * listener in a Java Swing component's constructor and removing it on dispose.
 */
export function useKeyboard(dispatch: (key: Key) => void): void {
  useEffect(() => {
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
