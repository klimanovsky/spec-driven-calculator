import type { Key } from '../domain/keys.ts';

/** How a key looks (SPEC §4.2 tokens): digits and operators on key-bg, functions on key-fn-bg. */
export type KeyVariant = 'digit' | 'operator' | 'function' | 'equals';

export interface KeySpec {
  readonly key: Key;
  /** The visible label. */
  readonly label: string;
  /** The accessible name (NFR-2). */
  readonly name: string;
  readonly variant: KeyVariant;
  /** `0` spans two columns (SPEC §4.2). */
  readonly wide?: boolean;
}

const digit = (d: Extract<Key, { type: 'digit' }>['digit']): KeySpec => ({
  key: { type: 'digit', digit: d },
  label: d,
  name: d,
  variant: 'digit',
});

/** The key layout of SPEC §4.2, row by row, top to bottom. The one table the keypad renders. */
export const KEY_LAYOUT: readonly KeySpec[] = [
  { key: { type: 'clear' }, label: 'AC', name: 'AC, all clear', variant: 'function' },
  { key: { type: 'backspace' }, label: '⌫', name: 'backspace', variant: 'function' },
  { key: { type: 'sign' }, label: '±', name: 'toggle sign', variant: 'function' },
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
  { ...digit('0'), wide: true },
  { key: { type: 'point' }, label: '.', name: 'decimal point', variant: 'digit' },
  { key: { type: 'equals' }, label: '=', name: 'equals', variant: 'equals' },
];
