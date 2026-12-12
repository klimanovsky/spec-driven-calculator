import type { ReactNode } from 'react';
import { THEME_OPTIONS, type ThemePreference } from './theme.ts';

/**
 * The marks ☀ ◐ ☾ as SVG, so all three are the same height (deliverables, v0.11). Decorative: each
 * radio is named by its sr-only text, so assistive tech hears "Light", not "black sun with rays".
 */
const MARKS: Readonly<Record<ThemePreference, ReactNode>> = {
  light: (
    <>
      <circle cx="12" cy="12" r="4.5" className="fill-current" />
      <path
        d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"
        className="fill-none stroke-current stroke-[2.5]"
        strokeLinecap="round"
      />
    </>
  ),
  system: (
    <>
      <circle cx="12" cy="12" r="9.5" className="fill-none stroke-current stroke-[2.5]" />
      <path d="M12 2.5a9.5 9.5 0 0 0 0 19z" className="fill-current" />
    </>
  ),
  // Crescent: circle r 9 at (12, 12) minus circle r 7 at (17, 12); they meet at (17.7, 5.04 | 18.96).
  dark: <path d="M17.7 5.04A9 9 0 1 0 17.7 18.96A7 7 0 0 1 17.7 5.04z" className="fill-current" />,
};

/**
 * NFR-27: the Lovable theme slider (D-30, v0.11), built on native radio inputs (D-31). The browser
 * provides the group semantics, the checked state and arrow keys; like a Swing ButtonGroup of
 * JRadioButtons, one is selected. Each label covers one third of the slider (track and mark), so
 * clicking anywhere in that column chooses it; the knob is decoration that follows `value`.
 */
export function ThemeSwitch({
  value,
  onChange,
}: {
  readonly value: ThemePreference;
  readonly onChange: (preference: ThemePreference) => void;
}) {
  return (
    <fieldset className="mb-3 flex justify-end pr-(--spacing-shadow)">
      <legend className="sr-only">Theme</legend>
      <div className="theme-slider font-mono">
        <div data-testid="theme-track" className="theme-slider-track track-focus">
          <div data-testid="theme-knob" data-position={value} className="theme-slider-thumb" />
        </div>
        <div className="absolute inset-0 grid grid-cols-3">
          {THEME_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="text-toggle-text flex h-full w-full cursor-pointer items-end justify-center"
            >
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
              <span className="sr-only">{option.label}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="theme-slider-mark">
                {MARKS[option.value]}
              </svg>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
