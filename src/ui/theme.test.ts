import { describe, expect, it } from 'vitest';
import {
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  applyTheme,
  browserStorage,
  parseThemePreference,
  readStoredTheme,
  type ThemeStorage,
} from './theme.ts';

/** In-memory storage with the two methods the theme module uses. */
function memoryStorage(initial: Record<string, string> = {}): ThemeStorage & {
  readonly data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

/** Storage that throws on every call, like blocked storage in some private modes. */
const throwingStorage: ThemeStorage = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
  removeItem: () => {
    throw new Error('SecurityError');
  },
};

describe('theme preference', () => {
  it('[NFR-27] offers Light, System and Dark in that order', () => {
    expect(THEME_OPTIONS.map((option) => option.label)).toEqual(['Light', 'System', 'Dark']);
  });

  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    ['system', 'system'],
    [null, 'system'],
    ['', 'system'],
    ['blue', 'system'],
    ['Dark', 'system'],
  ] as const)('[NFR-27] parses the stored value %j as %s', (raw, expected) => {
    expect(parseThemePreference(raw)).toBe(expected);
  });

  it('[NFR-27] reads the stored preference', () => {
    expect(readStoredTheme(memoryStorage({ [THEME_STORAGE_KEY]: 'dark' }))).toBe('dark');
    expect(readStoredTheme(memoryStorage())).toBe('system');
  });

  it('[NFR-27] browserStorage falls back to a no-op storage when the getter throws (review R1)', () => {
    const storage = browserStorage(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    });
    expect(readStoredTheme(storage)).toBe('system');
    expect(() => {
      applyTheme('dark', document.createElement('html'), storage);
      applyTheme('system', document.createElement('html'), storage);
    }).not.toThrow();
    const real = memoryStorage();
    expect(browserStorage(() => real)).toBe(real);
  });

  it('[NFR-27] unreadable storage means System', () => {
    expect(readStoredTheme(throwingStorage)).toBe('system');
  });
});

describe('applyTheme', () => {
  it.each(['light', 'dark'] as const)(
    '[NFR-27][NFR-11] %s sets data-theme on the root and stores the choice',
    (preference) => {
      const root = document.createElement('html');
      const storage = memoryStorage();
      applyTheme(preference, root, storage);
      expect(root.dataset.theme).toBe(preference);
      expect(storage.data.get(THEME_STORAGE_KEY)).toBe(preference);
    },
  );

  it('[NFR-27][NFR-11] system removes data-theme and the stored choice, so the OS decides', () => {
    const root = document.createElement('html');
    root.dataset.theme = 'dark';
    const storage = memoryStorage({ [THEME_STORAGE_KEY]: 'dark' });
    applyTheme('system', root, storage);
    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(storage.data.has(THEME_STORAGE_KEY)).toBe(false);
  });

  it('[NFR-27] still applies the theme when storage throws', () => {
    const root = document.createElement('html');
    applyTheme('dark', root, throwingStorage);
    expect(root.dataset.theme).toBe('dark');
    applyTheme('system', root, throwingStorage);
    expect(root.hasAttribute('data-theme')).toBe(false);
  });
});
