import { describe, expect, it } from 'vitest';
import type { Key } from './keys.ts';
import { reduce } from './reducer.ts';
import { initialState } from './state.ts';

describe('reduce (skeleton, ADR-0004)', () => {
  it('[FR-19] AC returns the initial state', () => {
    expect(reduce(initialState, { type: 'clear' })).toBe(initialState);
  });

  it.each<Key>([
    { type: 'digit', digit: '7' },
    { type: 'point' },
    { type: 'operator', op: '+' },
    { type: 'equals' },
    { type: 'sign' },
    { type: 'backspace' },
  ])('[D-24] leaves the state unchanged for a key whose increment has not started: %o', (key) => {
    expect(reduce(initialState, key)).toBe(initialState);
  });
});
