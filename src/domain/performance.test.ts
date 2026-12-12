import { describe, expect, it } from 'vitest';
import type { Key, Operator } from './keys.ts';
import { reduce } from './reducer.ts';
import { initialState, type State } from './state.ts';
import { view } from './view.ts';

/** 1,000 keys: `123 + 456 × 789 ÷ …` (3-digit operands, every operator), ending with `=`. */
function thousandKeys(): readonly Key[] {
  const ops: readonly Operator[] = ['+', '×', '−', '÷'];
  const keys: Key[] = [];
  for (let i = 0; keys.length < 999; i++) {
    keys.push(
      { type: 'digit', digit: '1' },
      { type: 'digit', digit: '2' },
      { type: 'digit', digit: '3' },
      { type: 'operator', op: ops[i % ops.length] ?? '+' },
    );
  }
  keys.length = 999;
  keys.push({ type: 'equals' });
  return keys;
}

/** NFR-18 proxy: the keys through the reducer (evaluating at `=`), then the display formatted. */
function run(keys: readonly Key[]): State {
  const state = keys.reduce(reduce, initialState);
  view(state);
  return state;
}

describe('performance', () => {
  it('[NFR-18] evaluating and formatting an expression of 1,000 keys takes under 16 ms', () => {
    const keys = thousandKeys();
    expect(keys).toHaveLength(1000);
    run(keys); // warm-up, so the JIT compiler's first pass isn't measured
    const start = performance.now();
    const state = run(keys);
    const elapsed = performance.now() - start;
    expect(state.kind).not.toBe('editing');
    expect(elapsed).toBeLessThan(16);
  });
});
