import type { Digit, Key } from '../domain/keys.ts';

/** How a key looks (SPEC §4.2 tokens): key-bg, key-op-bg, key-fn-bg, key-sign-bg or accent. */
export type KeyVariant = 'digit' | 'operator' | 'function' | 'sign' | 'equals';

export interface KeySpec {
  readonly key: Key;
  /** The visible label. */
  readonly label: string;
  /** The accessible name (NFR-2). */
  readonly name: string;
  readonly variant: KeyVariant;
}

/** A grid cell: a key, or the empty cell of row 1 (SPEC §4.2, D-30). */
export type KeypadCell = KeySpec | 'empty';

const digit = (d: Digit): KeySpec => ({
  key: { type: 'digit', digit: d },
  label: d,
  name: d,
  variant: 'digit',
});

/** The key layout of SPEC §4.2 (v0.7, D-30), row by row, top to bottom. The one table the keypad renders. */
export const KEYPAD_CELLS: readonly KeypadCell[] = [
  { key: { type: 'clear' }, label: 'AC', name: 'AC, all clear', variant: 'function' },
  'empty',
  { key: { type: 'backspace' }, label: '⌫', name: 'backspace', variant: 'function' },
  { key: { type: 'operator', op: '÷' }, label: '÷', name: 'divided by', variant: 'operator' },
  digit('7'),
  digit('8'),
  digit('9'),
  { key: { type: 'operator', op: '×' }, label: '×', name: 'times', variant: 'operator' },
  digit('4'),
  digit('5'),
  digit('6'),
  { key: { type: 'operator', op: '−' }, label: '−', name: 'minus', variant: 'operator' },
  digit('1'),
  digit('2'),
  digit('3'),
  { key: { type: 'operator', op: '+' }, label: '+', name: 'plus', variant: 'operator' },
  { key: { type: 'sign' }, label: '±', name: 'toggle sign', variant: 'sign' },
  digit('0'),
  { key: { type: 'point' }, label: '.', name: 'decimal point', variant: 'digit' },
  { key: { type: 'equals' }, label: '=', name: 'equals', variant: 'equals' },
];

/** The keys alone, in layout order. */
export const KEY_LAYOUT: readonly KeySpec[] = KEYPAD_CELLS.filter(
  (cell): cell is KeySpec => cell !== 'empty',
);
