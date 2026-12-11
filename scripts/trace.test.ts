import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  citedIds,
  extractIds,
  goldenIds,
  parsePlan,
  parseSpec,
  tableCells,
  trace,
} from './trace.ts';

const fixture = (name: string): string =>
  readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), 'utf8');
const spec = parseSpec(fixture('spec.md'));
const plan = parsePlan(fixture('plan.md'));

describe('trace (G-3)', () => {
  it('[G-3] extracts IDs and expands ranges', () => {
    expect(extractIds('FR-1 … FR-3, NFR-2…4, G-1 ... G-2 and D-9')).toEqual([
      'FR-1',
      'FR-2',
      'FR-3',
      'NFR-2',
      'NFR-3',
      'NFR-4',
      'G-1',
      'G-2',
      'D-9',
    ]);
  });

  it('[G-3] splits table rows without breaking on |x| inside a cell', () => {
    expect(tableCells('| D-8 | Fixed for `|x| < 1`. | Accepted |')).toEqual([
      'D-8',
      'Fixed for `|x| < 1`.',
      'Accepted',
    ]);
  });

  it('[G-3] collects every ID the spec defines', () => {
    expect([...spec.defined].sort()).toEqual(
      ['SRC-1', 'FR-1', 'FR-2', 'FR-3', 'NFR-1', 'NFR-2', 'NFR-3', 'NFR-4']
        .concat(['D-1', 'D-2', 'D-3', 'D-4', 'D-5', 'D-6', 'G-1', 'Q-1'])
        .sort(),
    );
  });

  it('[G-3] needs tests for FRs and T-verified NFRs, skipping withdrawn ones', () => {
    expect([...spec.needsTest].sort()).toEqual(['FR-1', 'FR-2', 'NFR-1', 'NFR-3']);
  });

  it('[G-3] reads decision statuses and references from FR, NFR and gate text only', () => {
    expect(spec.decisions.get('D-3')).toBe('Pending verification');
    expect([...spec.referencedDecisions].sort()).toEqual(['D-1', 'D-2', 'D-3', 'D-4']);
  });

  it('[G-3] reads started and planned increments from PLAN §5', () => {
    expect([...plan.started].sort()).toEqual(['FR-1', 'G-1', 'NFR-1', 'NFR-3']);
    expect(plan.all.has('NFR-4')).toBe(true);
    expect(plan.errors).toEqual([]);
  });

  it('[G-3] reports a missing increments table and unknown statuses', () => {
    expect(parsePlan('# empty').errors).toEqual(['PLAN §5: no increment rows found']);
    const bad = '## 5. Increments\n\n| 0 | `x` | y | FR-1 | Someday |\n\n## 6. Next\n';
    expect(parsePlan(bad).errors).toEqual(['PLAN §5: increment 0 has unknown status "Someday"']);
  });

  it('[G-3] reads IDs from test titles, including it.each and several tags', () => {
    expect(citedIds(fixture('sample-test.txt'))).toEqual([
      'FR-1',
      'FR-2',
      'NFR-3',
      'FR-1',
      'NFR-1',
    ]);
  });

  it('[G-3] reads golden row IDs from the acceptance JSON', () => {
    expect(goldenIds('[{"id":"FR-2","keys":"1"},{"keys":"2"},null]')).toEqual(['FR-2']);
    expect(goldenIds('{}')).toEqual([]);
  });

  it('[G-3] passes when every started requirement has a tagged test', () => {
    const report = trace(spec, plan, ['FR-1', 'NFR-1', 'NFR-3']);
    expect(report.required).toEqual(['FR-1', 'NFR-1', 'NFR-3']);
    expect(report.covered).toEqual(report.required);
    expect(report.planned).toEqual(['FR-2']);
    expect(report.errors).toEqual(['D-5 (Accepted) is not referenced by any FR, NFR or gate']);
  });

  it('[G-3] fails for test files that no test project runs', () => {
    const report = trace(spec, plan, ['FR-1', 'NFR-1', 'NFR-3'], ['src/ui/keymap.spec.ts']);
    expect(report.errors).toContain(
      'src/ui/keymap.spec.ts is a test file that no test project runs (scripts/test-globs.ts)',
    );
  });

  it('[G-3] fails for missing tests, unknown cited IDs and unknown plan IDs', () => {
    const badPlan = { ...plan, all: new Set([...plan.all, 'FR-99']) };
    const report = trace(spec, badPlan, ['FR-1', 'FR-42']);
    expect(report.errors).toEqual([
      'A test cites FR-42, which the SPEC does not define',
      'PLAN §5 names FR-99, which the SPEC does not define',
      'D-5 (Accepted) is not referenced by any FR, NFR or gate',
      'NFR-1 is in a started increment but has no tagged test',
      'NFR-3 is in a started increment but has no tagged test',
    ]);
  });
});
