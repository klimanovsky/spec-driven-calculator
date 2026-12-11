import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluate.ts';

describe('evaluate', () => {
  it('[FR-3] adds two typed decimals exactly: 0.1 + 0.2 = 0.3', () => {
    const result = evaluate({ first: '0.1', rest: [{ op: '+', operand: '0.2' }] });

    expect(result.toString()).toBe('0.3');
  });

  it('[FR-3] subtracts two typed decimals exactly: 0.3 − 0.1 = 0.2', () => {
    const result = evaluate({ first: '0.3', rest: [{ op: '−', operand: '0.1' }] });

    expect(result.toString()).toBe('0.2');
  });
});
