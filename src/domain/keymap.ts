import type { Digit, Key } from './keys.ts';

/**
 * A physical key press as plain data (ADR-0003): `KeyboardEvent.key` and the modifier flags, so the
 * domain needs no DOM types.
 */
export interface KeyPress {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
}

/** FR-30, one entry per row of the mapping table (digits are added below). */
const NAMED_KEYS: Readonly<Record<string, Key>> = {
  '.': { type: 'point' },
  ',': { type: 'point' },
  '+': { type: 'operator', op: '+' },
  '-': { type: 'operator', op: '−' },
  '*': { type: 'operator', op: '×' },
  x: { type: 'operator', op: '×' },
  X: { type: 'operator', op: '×' },
  '/': { type: 'operator', op: '÷' },
  Enter: { type: 'equals' },
  '=': { type: 'equals' },
  Backspace: { type: 'backspace' },
  Escape: { type: 'clear' },
  Delete: { type: 'clear' },
  F9: { type: 'sign' },
};

const DIGITS: readonly Digit[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/** `KeyboardEvent.key` is the same for the main row and the numeric keypad (FR-30). */
const KEYS: ReadonlyMap<string, Key> = new Map([
  ...DIGITS.map((digit): [string, Key] => [digit, { type: 'digit', digit }]),
  ...Object.entries(NAMED_KEYS),
]);

/**
 * FR-30: the calculator key for a physical key, or null when the key is not handled. FR-32: a key
 * pressed with Ctrl, Meta or Alt is never handled, so browser shortcuts keep working. Space is not
 * mapped, so it keeps activating the focused button (FR-31).
 */
export function toKey(press: KeyPress): Key | null {
  if (press.ctrlKey || press.metaKey || press.altKey) return null;
  return KEYS.get(press.key) ?? null;
}
