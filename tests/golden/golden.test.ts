import { describe, expect, it } from 'vitest';
import { acceptanceRows, parseAcceptance } from './acceptance.ts';
import { parseKeys } from './parseKeys.ts';

/**
 * Outer loop of the double loop (ADR-0007): every SPEC acceptance row, executable.
 * Increment 0 ships the table empty. Increment 1 adds its rows (red) and wires the runner to
 * `parseKeys(keys).reduce(reduce, initialState)` → `view` once those domain modules exist.
 */
describe('golden acceptance table', () => {
  it('[D-23] every row is well-formed and its keys parse', () => {
    for (const row of acceptanceRows) {
      expect(() => parseKeys(row.keys)).not.toThrow();
    }
  });

  it('[D-23] rejects malformed tables', () => {
    expect(() => parseAcceptance({})).toThrow('must be an array');
    expect(() => parseAcceptance([{ id: 'FR-1', keys: '1' }])).toThrow('row 0 is malformed');
    expect(() => parseAcceptance([null])).toThrow('row 0 is malformed');
    expect(() => parseAcceptance([{ id: 'X-1', keys: '1', main: '1' }])).toThrow(
      'row 0 is malformed',
    );
  });

  it('[D-23] accepts a well-formed row', () => {
    const row = {
      id: 'FR-2',
      keys: '2 + 3 × 4 =',
      main: '14',
      secondary: '2 + 3 × 4 =',
      e2e: true,
    };
    expect(parseAcceptance([row])).toEqual([row]);
  });
});
