import { describe, expect, it } from 'vitest';
import { Dec } from './decimal.ts';
import { derived, typed } from './evaluate.ts';
import { initialState, type State } from './state.ts';
import type { Operator } from './keys.ts';
import { type DisplayStatus, view } from './view.ts';

describe('view', () => {
  it('[FR-26] the empty expression shows 0 on the main line and nothing on the secondary line', () => {
    expect(view(initialState)).toEqual({
      main: '0',
      secondary: '',
      status: 'editing',
      activeOperator: null,
    });
  });

  it('[FR-26][FR-27] while editing, the main line shows the formatted entry: 1234 shows 1,234', () => {
    expect(view({ kind: 'editing', terms: [], entry: typed('1234') })).toEqual({
      main: '1,234',
      secondary: '',
      status: 'editing',
      activeOperator: null,
    });
  });

  it('[FR-13][FR-26] a result shows the value on the main line and the expression with = on the secondary line', () => {
    const state = {
      kind: 'result',
      expression: { terms: [{ operand: typed('1.50'), op: '+' }], last: typed('1') },
      value: Dec.parse('2.5'),
    } satisfies State;
    expect(view(state)).toEqual({
      main: '2.5',
      secondary: '1.50 + 1 =',
      status: 'result',
      activeOperator: null,
    });
  });

  it('[FR-18][FR-26] a negated result has an empty secondary line', () => {
    const state = { kind: 'result', expression: null, value: Dec.parse('-5') } satisfies State;
    expect(view(state)).toEqual({
      main: '−5',
      secondary: '',
      status: 'result',
      activeOperator: null,
    });
  });

  it.each<[string, State, string, Operator | null]>([
    [
      '2 + 0.',
      { kind: 'editing', terms: [{ operand: typed('2'), op: '+' }], entry: typed('0.') },
      '2 + 0.',
      null,
    ],
    [
      '0 +',
      { kind: 'editing', terms: [{ operand: typed('0'), op: '+' }], entry: typed('') },
      '0 +',
      '+',
    ],
    [
      '1,234 − 5',
      { kind: 'editing', terms: [{ operand: typed('1234'), op: '−' }], entry: typed('5') },
      '1,234 − 5',
      null,
    ],
  ])(
    '[FR-26][FR-29] while editing, the main line shows the whole expression: %s',
    (_label, state, main, activeOperator) => {
      expect(view(state)).toEqual({ main, secondary: '', status: 'editing', activeOperator });
    },
  );

  it.each<[string, Dec, string]>([
    ['a negative value has U+2212', Dec.parse('-3'), '−3 ×'],
    ['the integer part is grouped', Dec.parse('12345.5'), '12,345.5 ×'],
  ])(
    '[FR-16][FR-28][FR-29] a result-derived operand is shown in the result format: %s',
    (_label, value, main) => {
      const state = {
        kind: 'editing',
        terms: [{ operand: derived(value), op: '×' }],
        entry: typed(''),
      } satisfies State;
      expect(view(state)).toEqual({ main, secondary: '', status: 'editing', activeOperator: '×' });
    },
  );

  it.each<[string, State, DisplayStatus]>([
    ['Editing', initialState, 'editing'],
    ['Result', { kind: 'result', expression: null, value: Dec.parse('1') }, 'result'],
    [
      'Error',
      {
        kind: 'error',
        reason: 'divide-by-zero',
        expression: { terms: [{ operand: typed('5'), op: '÷' }], last: typed('0') },
        before: { kind: 'editing', terms: [{ operand: typed('5'), op: '÷' }], entry: typed('0') },
      },
      'error',
    ],
  ])('[FR-26] the status names the display state: %s', (_label, state, status) => {
    expect(view(state).status).toBe(status);
  });

  it.each<[string, State, Operator | null]>([
    [
      'an expression ending with an operator: 2 ×',
      { kind: 'editing', terms: [{ operand: typed('2'), op: '×' }], entry: typed('') },
      '×',
    ],
    [
      'the last of several operators: 2 + 3 −',
      {
        kind: 'editing',
        terms: [
          { operand: typed('2'), op: '+' },
          { operand: typed('3'), op: '−' },
        ],
        entry: typed(''),
      },
      '−',
    ],
    ['the empty expression', initialState, null],
    [
      'an expression ending with an operand: 2 + 3',
      { kind: 'editing', terms: [{ operand: typed('2'), op: '+' }], entry: typed('3') },
      null,
    ],
    [
      'an expression ending with a result-derived operand (after ⌫)',
      { kind: 'editing', terms: [], entry: derived(Dec.parse('7')) },
      null,
    ],
    ['a result', { kind: 'result', expression: null, value: Dec.parse('1') }, null],
    [
      'an error',
      {
        kind: 'error',
        reason: 'out-of-range',
        expression: { terms: [{ operand: typed('9'), op: '×' }], last: typed('9') },
        before: { kind: 'editing', terms: [{ operand: typed('9'), op: '×' }], entry: typed('9') },
      },
      null,
    ],
  ])('[NFR-26] the active operator: %s', (_label, state, active) => {
    expect(view(state).activeOperator).toBe(active);
  });
});
