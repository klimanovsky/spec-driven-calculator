import { describe, expect, it } from 'vitest';
import { Dec } from './decimal.ts';
import type { Key, Operator } from './keys.ts';
import { derived, typed } from './evaluate.ts';
import { reduce } from './reducer.ts';
import { initialState, type State } from './state.ts';
import { view } from './view.ts';

describe('reduce', () => {
  it('[FR-19] AC returns the initial state', () => {
    expect(reduce(initialState, { type: 'clear' })).toBe(initialState);
  });

  it('[FR-5] a digit is appended to the entry', () => {
    expect(reduce(initialState, { type: 'digit', digit: '7' })).toEqual({
      kind: 'editing',
      terms: [],
      entry: typed('7'),
    });
  });

  it('[FR-6] a point is added to the entry', () => {
    expect(reduce(initialState, { type: 'point' })).toEqual({
      kind: 'editing',
      terms: [],
      entry: typed('0.'),
    });
  });

  it('[FR-10][FR-8] an operator after an entry completes it and appends the operator', () => {
    expect(
      reduce({ kind: 'editing', terms: [], entry: typed('5.') }, { type: 'operator', op: '+' }),
    ).toEqual({
      kind: 'editing',
      terms: [{ operand: typed('5'), op: '+' }],
      entry: typed(''),
    });
  });

  it('[FR-11] an operator after an operator replaces it: 2 + − gives 2 −', () => {
    const state: State = {
      kind: 'editing',
      terms: [{ operand: typed('2'), op: '+' }],
      entry: typed(''),
    };
    expect(reduce(state, { type: 'operator', op: '−' })).toEqual({
      kind: 'editing',
      terms: [{ operand: typed('2'), op: '−' }],
      entry: typed(''),
    });
  });

  it('[FR-12] an operator on an empty expression makes 0 the first operand: + gives 0 +', () => {
    expect(reduce(initialState, { type: 'operator', op: '+' })).toEqual({
      kind: 'editing',
      terms: [{ operand: typed('0'), op: '+' }],
      entry: typed(''),
    });
  });

  it('[FR-13][FR-8] = after an entry completes it and evaluates: 5 − 5. = is a result of 0', () => {
    const state: State = {
      kind: 'editing',
      terms: [{ operand: typed('5'), op: '−' }],
      entry: typed('5.'),
    };
    expect(reduce(state, { type: 'equals' })).toEqual({
      kind: 'result',
      expression: { terms: [{ operand: typed('5'), op: '−' }], last: typed('5') },
      value: Dec.parse('0'),
    });
  });

  it('[FR-4] = rounds the final result half-up to 12 significant digits: 2 ÷ 3 = 0.666666666667', () => {
    const state: State = {
      kind: 'editing',
      terms: [{ operand: typed('2'), op: '÷' }],
      entry: typed('3'),
    };
    expect(reduce(state, { type: 'equals' })).toEqual({
      kind: 'result',
      expression: { terms: [{ operand: typed('2'), op: '÷' }], last: typed('3') },
      value: Dec.parse('0.666666666667'),
    });
  });

  it('[FR-4] an exact tie rounds up: 100000000000 + 0.5 = 100000000001', () => {
    const state: State = {
      kind: 'editing',
      terms: [{ operand: typed('100000000000'), op: '+' }],
      entry: typed('0.5'),
    };
    expect(reduce(state, { type: 'equals' })).toMatchObject({
      kind: 'result',
      value: Dec.parse('100000000001'),
    });
  });

  it('[FR-3][FR-4] ÷ keeps guard digits, so 1 ÷ 3 × 3 = 1', () => {
    const state: State = {
      kind: 'editing',
      terms: [
        { operand: typed('1'), op: '÷' },
        { operand: typed('3'), op: '×' },
      ],
      entry: typed('3'),
    };
    const next = reduce(state, { type: 'equals' });
    expect(next).toMatchObject({ kind: 'result', value: Dec.parse('1') });
  });

  it.each<[string, State]>([
    ['the expression is empty', initialState],
    [
      'it ends with an operator',
      { kind: 'editing', terms: [{ operand: typed('2'), op: '+' }], entry: typed('') },
    ],
  ])('[FR-14] = changes nothing when %s', (_label, state) => {
    expect(reduce(state, { type: 'equals' })).toBe(state);
  });

  it.each<[string, Operator, State, State]>([
    [
      'after an entry, × is appended: 5 ×',
      '×',
      { kind: 'editing', terms: [], entry: typed('5') },
      { kind: 'editing', terms: [{ operand: typed('5'), op: '×' }], entry: typed('') },
    ],
    [
      'after +, × replaces it: 2 + × gives 2 ×',
      '×',
      { kind: 'editing', terms: [{ operand: typed('2'), op: '+' }], entry: typed('') },
      { kind: 'editing', terms: [{ operand: typed('2'), op: '×' }], entry: typed('') },
    ],
    [
      'after ×, ÷ replaces it: 2 × ÷ gives 2 ÷',
      '÷',
      { kind: 'editing', terms: [{ operand: typed('2'), op: '×' }], entry: typed('') },
      { kind: 'editing', terms: [{ operand: typed('2'), op: '÷' }], entry: typed('') },
    ],
  ])('[FR-10][FR-11] × and ÷ work like + and −: %s', (_title, op, state, expected) => {
    expect(reduce(state, { type: 'operator', op })).toEqual(expected);
  });

  it('[FR-9] ± flips the sign of a typed entry: 2 × 3 ± gives 2 × −3', () => {
    const state: State = {
      kind: 'editing',
      terms: [{ operand: typed('2'), op: '×' }],
      entry: typed('3'),
    };
    expect(reduce(state, { type: 'sign' })).toEqual({ ...state, entry: typed('-3') });
  });

  it('[FR-20] ⌫ on an empty expression does nothing', () => {
    expect(reduce(initialState, { type: 'backspace' })).toBe(initialState);
  });

  it.each([
    ['123', '12'],
    ['5.', '5'],
    ['-5.2', '-5.'],
    ['-0.', '-0'],
  ])('[FR-20] ⌫ removes the last character of a typed entry: %s gives %s', (entry, left) => {
    const state: State = { kind: 'editing', terms: [], entry: typed(entry) };
    expect(reduce(state, { type: 'backspace' })).toEqual({ ...state, entry: typed(left) });
  });

  it('[FR-21] ⌫ that leaves a sign with no digits removes the sign too: −5 gives the empty entry', () => {
    const state: State = { kind: 'editing', terms: [], entry: typed('-5') };
    expect(reduce(state, { type: 'backspace' })).toEqual({ ...state, entry: typed('') });
  });

  it('[FR-20] ⌫ after an operator removes it, and the operand before it becomes the entry: 2 + gives 2', () => {
    const state: State = {
      kind: 'editing',
      terms: [{ operand: typed('2'), op: '+' }],
      entry: typed(''),
    };
    expect(reduce(state, { type: 'backspace' })).toEqual({
      kind: 'editing',
      terms: [],
      entry: typed('2'),
    });
  });

  const derivedFive: State = { kind: 'editing', terms: [], entry: derived(Dec.parse('5')) };

  it('[FR-20][FR-16] ⌫ after an operator that follows a result-derived operand makes it the entry, still atomic', () => {
    const state: State = {
      kind: 'editing',
      terms: [{ operand: derived(Dec.parse('5')), op: '+' }],
      entry: typed(''),
    };
    expect(reduce(state, { type: 'backspace' })).toEqual(derivedFive);
  });

  it('[FR-20] ⌫ on a result-derived entry removes the whole operand', () => {
    expect(reduce(derivedFive, { type: 'backspace' })).toEqual({
      ...derivedFive,
      entry: typed(''),
    });
  });

  it('[FR-10][FR-8] an operator after a result-derived entry appends it as it is: 2 + 3 = + ⌫ × gives 5 ×', () => {
    expect(reduce(derivedFive, { type: 'operator', op: '×' })).toEqual({
      kind: 'editing',
      terms: [{ operand: derived(Dec.parse('5')), op: '×' }],
      entry: typed(''),
    });
  });

  it('[FR-13][FR-8] = after a result-derived entry evaluates it: 2 + 3 = + ⌫ = gives 5', () => {
    expect(reduce(derivedFive, { type: 'equals' })).toEqual({
      kind: 'result',
      expression: { terms: [], last: derived(Dec.parse('5')) },
      value: Dec.parse('5'),
    });
  });

  it('[FR-5] a digit replaces a result-derived entry: 2 + 3 = + ⌫ 7 gives 7 (SPEC v0.5)', () => {
    expect(reduce(derivedFive, { type: 'digit', digit: '7' })).toEqual({
      ...derivedFive,
      entry: typed('7'),
    });
  });

  it('[FR-6] a point replaces a result-derived entry with 0. (SPEC v0.5)', () => {
    expect(reduce(derivedFive, { type: 'point' })).toEqual({ ...derivedFive, entry: typed('0.') });
  });

  it('[FR-9] ± negates a result-derived entry as a value: 2 + 3 = + ⌫ ± gives −5 (SPEC v0.5)', () => {
    expect(reduce(derivedFive, { type: 'sign' })).toEqual({
      ...derivedFive,
      entry: derived(Dec.parse('-5')),
    });
  });

  it('[FR-9] ± does nothing on a result-derived entry of 0', () => {
    const zero: State = { kind: 'editing', terms: [], entry: derived(Dec.parse('0')) };
    expect(reduce(zero, { type: 'sign' })).toBe(zero);
  });

  const result: State = {
    kind: 'result',
    expression: { terms: [{ operand: typed('2'), op: '+' }], last: typed('3') },
    value: Dec.parse('5'),
  };

  it('[FR-19] AC after a result returns the initial state', () => {
    expect(reduce(result, { type: 'clear' })).toBe(initialState);
  });

  it('[FR-15] a digit after a result starts a new expression: 2 + 3 = 7 gives 7', () => {
    expect(reduce(result, { type: 'digit', digit: '7' })).toEqual({
      kind: 'editing',
      terms: [],
      entry: typed('7'),
    });
  });

  it('[FR-15] a point after a result starts a new expression: 2 + 3 = . gives 0.', () => {
    expect(reduce(result, { type: 'point' })).toEqual({
      kind: 'editing',
      terms: [],
      entry: typed('0.'),
    });
  });

  it('[FR-16][D-26] an operator after a result continues from the result value: 2 + 3 = × gives 5 ×', () => {
    expect(reduce(result, { type: 'operator', op: '×' })).toEqual({
      kind: 'editing',
      terms: [{ operand: derived(Dec.parse('5')), op: '×' }],
      entry: typed(''),
    });
  });

  it('[FR-17] = after a result does nothing', () => {
    expect(reduce(result, { type: 'equals' })).toBe(result);
  });

  it('[FR-22] ⌫ after a result does nothing', () => {
    expect(reduce(result, { type: 'backspace' })).toBe(result);
  });

  it('[FR-18] ± after a result negates it, clears the secondary line and stays a result', () => {
    expect(reduce(result, { type: 'sign' })).toEqual({
      kind: 'result',
      expression: null,
      value: Dec.parse('-5'),
    });
  });

  it('[FR-18] ± on a result of 0 does nothing', () => {
    const zero: State = { ...result, value: Dec.parse('0') };
    expect(reduce(zero, { type: 'sign' })).toBe(zero);
  });

  describe('errors', () => {
    const digit = (d: '0' | '2' | '5' | '7'): Key => ({ type: 'digit', digit: d });
    const op = (o: Operator): Key => ({ type: 'operator', op: o });
    const run = (...keys: Key[]): State => keys.reduce(reduce, initialState);
    const divideByZero = run(digit('5'), op('÷'), digit('0'), { type: 'equals' });

    it('[FR-23][FR-25] = with a zero divisor shows the error and the completed expression; ⌫ goes back', () => {
      const before: State = {
        kind: 'editing',
        terms: [{ operand: typed('5'), op: '÷' }],
        entry: typed('0.'),
      };
      const error = reduce(before, { type: 'equals' });
      expect(view(error)).toEqual({
        main: "Can't divide by zero",
        secondary: '5 ÷ 0 =',
        status: 'error',
        activeOperator: null,
      });
      expect(reduce(error, { type: 'backspace' })).toBe(before);
    });

    it('[FR-23] a zero divisor that is not the last operand is an error too: 2 ÷ 0 × 5 =', () => {
      const state = run(digit('2'), op('÷'), digit('0'), op('×'), digit('5'), { type: 'equals' });
      expect(state).toMatchObject({ kind: 'error', reason: 'divide-by-zero' });
    });

    it.each([
      ['1e99 × 10 = 1e100', '1e99', '×', '10'],
      ['1e-100 ÷ 10 = 1e-101', '1e-100', '÷', '10'],
    ] as const)(
      '[FR-24] a final result out of range is an error: %s',
      (_label, value, o, entry) => {
        const state: State = {
          kind: 'editing',
          terms: [{ operand: derived(Dec.parse(value)), op: o }],
          entry: typed(entry),
        };
        expect(reduce(state, { type: 'equals' })).toMatchObject({
          kind: 'error',
          reason: 'out-of-range',
        });
      },
    );

    it('[FR-24][FR-4] the range check uses the rounded result: 9.99999999999e99 + 9.9e87 rounds to 1e100', () => {
      const state: State = {
        kind: 'editing',
        terms: [{ operand: derived(Dec.parse('9.99999999999e99')), op: '+' }],
        entry: derived(Dec.parse('9.9e87')),
      };
      expect(reduce(state, { type: 'equals' })).toMatchObject({
        kind: 'error',
        reason: 'out-of-range',
      });
    });

    it('[FR-24] only the final result is checked: 1e99 × 10 ÷ 10 = 1e+99 passes through 1e100', () => {
      const state: State = {
        kind: 'editing',
        terms: [
          { operand: derived(Dec.parse('1e99')), op: '×' },
          { operand: typed('10'), op: '÷' },
        ],
        entry: typed('10'),
      };
      expect(view(reduce(state, { type: 'equals' }))).toEqual({
        main: '1e+99',
        secondary: '1e+99 × 10 ÷ 10 =',
        status: 'result',
        activeOperator: null,
      });
    });

    it('[FR-24] 1e-100 is still in range', () => {
      const state: State = {
        kind: 'editing',
        terms: [{ operand: derived(Dec.parse('1e-96')), op: '÷' }],
        entry: typed('10000'),
      };
      expect(reduce(state, { type: 'equals' })).toMatchObject({ kind: 'result' });
    });

    it('[FR-25] ⌫ returns to the expression exactly as typed before =: 5 ÷ 0. = ⌫ shows 5 ÷ 0.', () => {
      const state = run(
        digit('5'),
        op('÷'),
        digit('0'),
        { type: 'point' },
        { type: 'equals' },
        { type: 'backspace' },
      );
      expect(view(state)).toEqual({
        main: '5 ÷ 0.',
        secondary: '',
        status: 'editing',
        activeOperator: null,
      });
    });

    it('[FR-25] a digit after an error starts a new expression', () => {
      expect(reduce(divideByZero, digit('7'))).toEqual({
        kind: 'editing',
        terms: [],
        entry: typed('7'),
      });
    });

    it.each<Key>([op('+'), { type: 'sign' }, { type: 'equals' }])(
      '[FR-25] after an error, an operator, ± or = does nothing: %o',
      (key) => {
        expect(reduce(divideByZero, key)).toBe(divideByZero);
      },
    );

    it('[FR-25][FR-19] AC after an error resets', () => {
      expect(reduce(divideByZero, { type: 'clear' })).toBe(initialState);
    });
  });
});
