/**
 * Theme preference (NFR-27, D-31, ADR-0011). A UI concern, so it lives outside the domain.
 * `system` leaves the theme to `prefers-color-scheme` (NFR-11); `light` and `dark` set
 * `data-theme` on the root element, which switches `color-scheme` and with it every
 * `light-dark()` token in index.css.
 */
export type ThemePreference = 'light' | 'system' | 'dark';

/** The switch's options, in the order NFR-27 fixes. */
export const THEME_OPTIONS: readonly { readonly value: ThemePreference; readonly label: string }[] =
  [
    { value: 'light', label: 'Light' },
    { value: 'system', label: 'System' },
    { value: 'dark', label: 'Dark' },
  ];

export const THEME_STORAGE_KEY = 'calculator.theme';

/** The part of the Web Storage API the theme uses; `localStorage` satisfies it structurally. */
export type ThemeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Stands in when the browser refuses storage: nothing is remembered, nothing throws. */
const NO_STORAGE: ThemeStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

/**
 * The one way the app reaches `localStorage` (review R1). With storage blocked, even reading the
 * `window.localStorage` property throws a SecurityError; the theme then works without memory.
 */
export function browserStorage(read: () => ThemeStorage = () => window.localStorage): ThemeStorage {
  try {
    return read();
  } catch {
    return NO_STORAGE;
  }
}

/** Anything that is not a known preference (missing, empty, stale) means System. */
export function parseThemePreference(raw: string | null): ThemePreference {
  return THEME_OPTIONS.find((option) => option.value === raw)?.value ?? 'system';
}

/** Storage can throw (blocked or private mode); the app then behaves as if nothing was stored. */
export function readStoredTheme(storage: ThemeStorage): ThemePreference {
  try {
    return parseThemePreference(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

/** Applies the preference to the root element and remembers it. Storage errors only lose memory. */
export function applyTheme(
  preference: ThemePreference,
  root: HTMLElement,
  storage: ThemeStorage,
): void {
  if (preference === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = preference;
  }
  try {
    if (preference === 'system') {
      storage.removeItem(THEME_STORAGE_KEY);
    } else {
      storage.setItem(THEME_STORAGE_KEY, preference);
    }
  } catch {
    // Not remembered across reloads; the theme still applies now (NFR-27).
  }
}
