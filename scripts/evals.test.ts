import { describe, expect, it } from 'vitest';
import {
  formatReport,
  playwrightOutcomes,
  tally,
  titleIds,
  vitestOutcomes,
  type Outcome,
} from './evals.ts';

describe('pnpm evals report', () => {
  it('[D-23] reads the leading [ID] tags of a test title', () => {
    expect(titleIds('[FR-2][FR-1] FR-2/01 · 2 + 3 × 4 =')).toEqual(['FR-2', 'FR-1']);
    expect(titleIds('[D-23] the driver works')).toEqual(['D-23']);
    expect(titleIds('no tags [FR-9]')).toEqual([]);
  });

  it('[D-23] reads Vitest JSON: golden cases are the reducer column, invariants the property column', () => {
    const report = {
      testResults: [
        {
          name: '/repo/tests/golden/golden.cases.test.ts',
          assertionResults: [
            { title: '[FR-5] FR-5/01 · 0 5', status: 'failed' },
            { title: '[FR-5] FR-5/02 · 0 0', status: 'passed' },
          ],
        },
        {
          name: '/repo/tests/properties/invariants.test.ts',
          assertionResults: [{ title: '[FR-3] a + b − b = a', status: 'failed' }],
        },
      ],
    };
    expect(vitestOutcomes(report)).toEqual([
      { column: 'reducer', title: '[FR-5] FR-5/01 · 0 5', passed: false },
      { column: 'reducer', title: '[FR-5] FR-5/02 · 0 0', passed: true },
      { column: 'property', title: '[FR-3] a + b − b = a', passed: false },
    ]);
  });

  it('[D-23] reads Playwright JSON specs from nested suites', () => {
    const report = {
      suites: [
        {
          specs: [],
          suites: [
            {
              specs: [
                { title: '[FR-30][FR-2] FR-30/06 · 2 + 3 * 4 Enter', ok: false },
                { title: '[FR-27] FR-27/01 · 1234', ok: true },
              ],
            },
          ],
        },
      ],
    };
    expect(playwrightOutcomes(report)).toEqual([
      { column: 'ui', title: '[FR-30][FR-2] FR-30/06 · 2 + 3 * 4 Enter', passed: false },
      { column: 'ui', title: '[FR-27] FR-27/01 · 1234', passed: true },
    ]);
  });

  it('[D-23] rejects a report that is not the expected shape', () => {
    expect(() => vitestOutcomes({})).toThrow('Vitest JSON report has no testResults');
    expect(() => playwrightOutcomes([])).toThrow('Playwright JSON report has no suites');
  });

  const outcomes: Outcome[] = [
    { column: 'reducer', title: '[FR-2][FR-1] FR-2/01', passed: true },
    { column: 'reducer', title: '[FR-2] FR-2/02', passed: false },
    { column: 'ui', title: '[FR-2][FR-1] FR-2/01', passed: false },
    { column: 'property', title: '[FR-2] precedence', passed: false },
    { column: 'reducer', title: '[D-23] driver', passed: true },
  ];

  it('[D-23] tallies every outcome under each id its title cites', () => {
    const table = tally(outcomes);
    expect(table.get('FR-2')).toEqual({
      reducer: { passed: 1, total: 2 },
      property: { passed: 0, total: 1 },
      ui: { passed: 0, total: 1 },
    });
    expect(table.get('FR-1')?.reducer).toEqual({ passed: 1, total: 1 });
  });

  it('[D-23] prints a row per FR, "no cases" where there are none, and totals over distinct tests', () => {
    const report = formatReport(['FR-1', 'FR-2', 'FR-31'], outcomes);
    const lines = report.split('\n');
    expect(lines.find((line) => line.startsWith('FR-1 '))).toMatch(
      /^FR-1\s+1\/1\s+–\s+0\/1\s+50%\s+\(1\/2\)$/,
    );
    expect(lines.find((line) => line.startsWith('FR-2 '))).toMatch(
      /^FR-2\s+1\/2\s+0\/1\s+0\/1\s+25%\s+\(1\/4\)$/,
    );
    expect(lines.find((line) => line.startsWith('FR-31 '))).toMatch(/^FR-31\s+no cases$/);
    expect(lines.find((line) => line.startsWith('All '))).toMatch(
      /^All\s+1\/2\s+0\/1\s+0\/1\s+25%\s+\(1\/4\)$/,
    );
    expect(report).toContain('Harness tests (D-23): 1/1 passed');
  });
});
