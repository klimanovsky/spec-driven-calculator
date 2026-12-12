import { describe, expect, it } from 'vitest';
import type { Key } from './keys.ts';
import { type KeyPress, toKey } from './keymap.ts';

const press = (key: string, modifiers: Partial<KeyPress> = {}): KeyPress => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...modifiers,
});

describe('toKey', () => {
  it.each<[string, Key]>([
    ['0', { type: 'digit', digit: '0' }],
    ['5', { type: 'digit', digit: '5' }],
    ['9', { type: 'digit', digit: '9' }],
    ['.', { type: 'point' }],
    [',', { type: 'point' }],
    ['+', { type: 'operator', op: '+' }],
    ['-', { type: 'operator', op: '−' }],
    ['*', { type: 'operator', op: '×' }],
    ['x', { type: 'operator', op: '×' }],
    ['X', { type: 'operator', op: '×' }],
    ['/', { type: 'operator', op: '÷' }],
    ['Enter', { type: 'equals' }],
    ['=', { type: 'equals' }],
    ['Backspace', { type: 'backspace' }],
    ['Escape', { type: 'clear' }],
    ['Delete', { type: 'clear' }],
    ['F9', { type: 'sign' }],
  ])('[FR-30] maps the physical key "%s"', (key, expected) => {
    expect(toKey(press(key))).toEqual(expected);
  });

  it.each([' ', 'a', 'Tab', 'ArrowLeft', 'F5', '%'])(
    '[FR-30][FR-31] leaves an unmapped key to the browser: "%s"',
    (key) => {
      expect(toKey(press(key))).toBeNull();
    },
  );

  it.each<[string, Partial<KeyPress>]>([
    ['ctrl', { ctrlKey: true }],
    ['meta', { metaKey: true }],
    ['alt', { altKey: true }],
  ])(
    '[FR-32] does not handle a key pressed with %s, so browser shortcuts keep working',
    (_name, modifiers) => {
      expect(toKey(press('+', modifiers))).toBeNull();
    },
  );
});
