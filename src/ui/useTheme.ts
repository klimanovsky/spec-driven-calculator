import { useLayoutEffect, useState } from 'react';
import { applyTheme, readStoredTheme, type ThemePreference } from './theme.ts';

/**
 * The theme preference as React state (NFR-27). Starts from storage, so a reload restores the
 * choice; a layout effect applies it in the same commit as the checked radio, so the colors and
 * the control never disagree on screen. Returns a `[value, setter]` pair like `useState`.
 */
export function useTheme(): readonly [ThemePreference, (preference: ThemePreference) => void] {
  const [preference, setPreference] = useState(() => readStoredTheme(localStorage));
  useLayoutEffect(() => {
    applyTheme(preference, document.documentElement, localStorage);
  }, [preference]);
  return [preference, setPreference];
}
