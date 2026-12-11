import { describe, expect, it } from 'vitest';
import { acceptanceRows, parseAcceptance } from './acceptance.ts';
import { parseKeys } from './parseKeys.ts';
import { parsePhysicalKeys } from './physicalKeys.ts';

/**
 * Outer loop of the double loop (ADR-0007, ADR-0010): the SPEC acceptance tables, executable.
 * This file checks the table itself; the cases run in golden.cases.test.ts (reducer level) and
 * e2e/golden.spec.ts (UI level), both through the shared runner in runner.ts.
 */
describe('golden acceptance table', () => {
  it('[D-23] every case is well-formed and its keys parse for its input', () => {
    expect(acceptanceRows.length).toBeGreaterThan(0);
    for (const row of acceptanceRows) {
      const parse = row.input === 'keyboard' ? parsePhysicalKeys : parseKeys;
      expect(() => parse(row.keys), row.case).not.toThrow();
    }
  });

  const valid = { case: 'FR-2/01', id: 'FR-2', increment: 3, keys: '2 + 3 × 4 =', main: '14' };

  it('[D-23] accepts a minimal case and a case with every optional field', () => {
    const full = {
      ...valid,
      also: ['FR-1', 'FR-29'],
      input: 'keyboard',
      secondary: '2 + 3 × 4 =',
      e2e: true,
    };
    expect(parseAcceptance([valid, { ...full, case: 'FR-2/02' }])).toEqual([
      valid,
      { ...full, case: 'FR-2/02' },
    ]);
  });

  it.each([
    ['not an object', null],
    ['an id outside the FR family', { ...valid, id: 'X-1', case: 'X-1/01' }],
    ['no case id', { ...valid, case: undefined }],
    ['a case id that does not start with its id', { ...valid, case: 'FR-3/01' }],
    ['a case id without a two-digit number', { ...valid, case: 'FR-2/1' }],
    ['no increment', { ...valid, increment: undefined }],
    ['a fractional increment', { ...valid, increment: 1.5 }],
    ['increment 0', { ...valid, increment: 0 }],
    ['also that is not a list', { ...valid, also: 'FR-1' }],
    ['also with a non-FR id', { ...valid, also: ['NFR-2'] }],
    ['also repeating the primary id', { ...valid, also: ['FR-2'] }],
    ['an unknown input', { ...valid, input: 'mouse' }],
    ['no main line', { ...valid, main: undefined }],
    ['a non-string secondary line', { ...valid, secondary: 0 }],
    ['a non-boolean e2e flag', { ...valid, e2e: 'yes' }],
  ])('[D-23] rejects a row with %s', (_label, row) => {
    expect(() => parseAcceptance([row])).toThrow('row 0 is malformed');
  });

  it('[D-23] rejects a table that is not an array, or repeats a case id', () => {
    expect(() => parseAcceptance({})).toThrow('must be an array');
    expect(() => parseAcceptance([valid, valid])).toThrow('duplicate case FR-2/01');
  });
});
