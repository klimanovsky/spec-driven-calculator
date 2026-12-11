import { describe, expect, it } from 'vitest';
import type { Key } from './keys.ts';
import { reduce } from './reducer.ts';
import { initialState, type State } from './state.ts';

describe('reduce', () => {
  it('[FR-19] AC returns the initial state', () => {
    expect(reduce(initialState, { type: 'clear' })).toBe(initialState);
  });

  it('[FR-5] a digit is appended to the entry', () => {
    expect(reduce(initialState, { type: 'digit', digit: '7' })).toEqual({
      kind: 'editing',
      terms: [],
      entry: '7',
    });
  });

  it('[FR-6] a point is added to the entry', () => {
    expect(reduce(initialState, { type: 'point' })).toEqual({
      kind: 'editing',
      terms: [],
      entry: '0.',
    });
  });

  it('[FR-10][FR-8] an operator after an entry completes it and appends the operator', () => {
    expect(
      reduce({ kind: 'editing', terms: [], entry: '5.' }, { type: 'operator', op: '+' }),
    ).toEqual({
      kind: 'editing',
      terms: [{ operand: '5', op: '+' }],
      entry: '',
    });
  });

  it('[FR-11] an operator after an operator replaces it: 2 + − gives 2 −', () => {
    const state: State = { kind: 'editing', terms: [{ operand: '2', op: '+' }], entry: '' };
    expect(reduce(state, { type: 'operator', op: '−' })).toEqual({
      kind: 'editing',
      terms: [{ operand: '2', op: '−' }],
      entry: '',
    });
  });

  it('[FR-12] an operator on an empty expression makes 0 the first operand: + gives 0 +', () => {
    expect(reduce(initialState, { type: 'operator', op: '+' })).toEqual({
      kind: 'editing',
      terms: [{ operand: '0', op: '+' }],
      entry: '',
    });
  });

  it.each<Key>([
    { type: 'operator', op: '×' },
    { type: 'operator', op: '÷' },
    { type: 'equals' },
    { type: 'sign' },
    { type: 'backspace' },
  ])('[D-24] leaves the state unchanged for a key whose increment has not started: %o', (key) => {
    expect(reduce(initialState, key)).toBe(initialState);
  });
});
