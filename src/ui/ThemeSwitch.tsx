import type { ReactNode } from 'react';
import { THEME_OPTIONS, type ThemePreference } from './theme.ts';

/** Same key language as the keypad (D-30): raised when free, pressed in and underlined when chosen. */
const SEGMENT =
  'key-focus flex h-12 min-w-12 cursor-pointer items-center gap-1.5 rounded-key border-(length:--border-width-outline) border-text bg-key-bg px-2 text-sm font-bold text-text shadow-[var(--spacing-shadow)_var(--spacing-shadow)_0_0_var(--color-hard-shadow)] transition-[translate,box-shadow] duration-75 motion-reduce:transition-none has-checked:translate-x-(--spacing-shadow) has-checked:translate-y-(--spacing-shadow) has-checked:bg-key-fn-bg has-checked:underline has-checked:decoration-2 has-checked:underline-offset-4 has-checked:shadow-none';

/** Decorative icons: the visible text is the accessible name, so they are hidden from AT. */
const ICONS: Readonly<Record<ThemePreference, ReactNode>> = {
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  dark: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
};

/**
 * NFR-27: Light · System · Dark as a native radio group, styled as a segmented control.
 * The browser provides the group semantics, arrow-key movement and the checked state;
 * like a Swing ButtonGroup of JRadioButtons, only one can be selected.
 */
export function ThemeSwitch({
  value,
  onChange,
}: {
  readonly value: ThemePreference;
  readonly onChange: (preference: ThemePreference) => void;
}) {
  return (
    <fieldset className="mx-auto mb-6 flex w-full max-w-[400px] flex-wrap justify-end gap-2">
      <legend className="sr-only">Theme</legend>
      {THEME_OPTIONS.map((option) => (
        <label key={option.value} className={SEGMENT}>
          <input
            type="radio"
            name="theme"
            value={option.value}
            checked={value === option.value}
            onChange={() => {
              onChange(option.value);
            }}
            className="sr-only"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current stroke-2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {ICONS[option.value]}
          </svg>
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
