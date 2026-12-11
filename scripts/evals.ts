/**
 * `pnpm evals` (ADR-0010): runs every golden case and property invariant (GOLDEN_SCOPE=all) at
 * both levels, the reducer in Vitest and the UI in Playwright (Chromium, light), and prints the
 * pass rate per SPEC id. It is a report, not a gate: failing cases still exit 0, and only a
 * runner that produces no report exits 1. The gates (`pnpm test`, `pnpm test:e2e`) run the cases
 * of started increments only.
 *
 * Reporter output: Vitest `--reporter=json --outputFile` (https://vitest.dev/guide/reporters),
 * Playwright `--reporter=json` with PLAYWRIGHT_JSON_OUTPUT_FILE
 * (https://playwright.dev/docs/test-reporters#json-reporter).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { parseSpec } from './trace.ts';

export type Column = 'reducer' | 'property' | 'ui';
const COLUMNS: readonly Column[] = ['reducer', 'property', 'ui'];
const HEADINGS: Readonly<Record<Column, string>> = {
  reducer: 'Reducer',
  property: 'Property',
  ui: 'UI',
};

export interface Outcome {
  readonly column: Column;
  readonly title: string;
  readonly passed: boolean;
}

export interface Tally {
  readonly passed: number;
  readonly total: number;
}

/** The `[ID]` tags a title starts with (SPEC §6 tagging). */
export function titleIds(title: string): string[] {
  const tags = /^(?:\[[A-Z]+-\d+\])+/.exec(title)?.[0] ?? '';
  return tags.match(/[A-Z]+-\d+/g) ?? [];
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** Vitest's Jest-compatible JSON: testResults[] (one per file) → assertionResults[]. */
export function vitestOutcomes(report: unknown): Outcome[] {
  if (!isObject(report) || !Array.isArray(report.testResults)) {
    throw new Error('Vitest JSON report has no testResults');
  }
  return report.testResults.filter(isObject).flatMap((file) => {
    const column: Column = String(file.name).includes('tests/properties/') ? 'property' : 'reducer';
    return list(file.assertionResults)
      .filter(isObject)
      .map((test) => ({ column, title: String(test.title), passed: test.status === 'passed' }));
  });
}

/** Playwright's JSON: suites[] nest suites[] and hold specs[] with `title` and `ok`. */
export function playwrightOutcomes(report: unknown): Outcome[] {
  if (!isObject(report) || !Array.isArray(report.suites)) {
    throw new Error('Playwright JSON report has no suites');
  }
  const walk = (suites: unknown[]): Outcome[] =>
    suites.filter(isObject).flatMap((suite) => [
      ...list(suite.specs)
        .filter(isObject)
        .map((spec) => ({
          column: 'ui' as const,
          title: String(spec.title),
          passed: spec.ok === true,
        })),
      ...walk(list(suite.suites)),
    ]);
  return walk(report.suites);
}

const emptyRow = (): Record<Column, Tally> => ({
  reducer: { passed: 0, total: 0 },
  property: { passed: 0, total: 0 },
  ui: { passed: 0, total: 0 },
});

const add = (tally: Tally, passed: boolean): Tally => ({
  passed: tally.passed + (passed ? 1 : 0),
  total: tally.total + 1,
});

/** Per id, per column: a test counts under every id its title cites (primary and `also`). */
export function tally(outcomes: readonly Outcome[]): Map<string, Record<Column, Tally>> {
  const table = new Map<string, Record<Column, Tally>>();
  for (const outcome of outcomes) {
    for (const id of titleIds(outcome.title)) {
      const row = table.get(id) ?? emptyRow();
      table.set(id, { ...row, [outcome.column]: add(row[outcome.column], outcome.passed) });
    }
  }
  return table;
}

const cell = (t: Tally): string => (t.total === 0 ? '–' : `${String(t.passed)}/${String(t.total)}`);

function line(label: string, row: Record<Column, Tally>): string {
  const passed = COLUMNS.reduce((sum, column) => sum + row[column].passed, 0);
  const total = COLUMNS.reduce((sum, column) => sum + row[column].total, 0);
  if (total === 0) return `${label.padEnd(9)}no cases`;
  const rate = `${String(Math.round((100 * passed) / total))}%`.padStart(4);
  const cells = COLUMNS.map((column) => cell(row[column]).padEnd(10)).join('');
  return `${label.padEnd(9)}${cells}${rate}  (${String(passed)}/${String(total)})`;
}

/** One row per FR (in SPEC order), then totals over distinct tests, then harness tests. */
export function formatReport(frIds: readonly string[], outcomes: readonly Outcome[]): string {
  const table = tally(outcomes);
  const specOutcomes = outcomes.filter((o) => titleIds(o.title).some((id) => id.startsWith('FR-')));
  const harness = outcomes.filter((o) => titleIds(o.title).includes('D-23'));
  const totals = emptyRow();
  for (const o of specOutcomes) totals[o.column] = add(totals[o.column], o.passed);
  return [
    'Golden evals: pass rate per SPEC id (every case and invariant, GOLDEN_SCOPE=all)',
    'A test counts under every FR its title cites; "All" counts each test once.',
    '',
    `${'ID'.padEnd(9)}${COLUMNS.map((c) => HEADINGS[c].padEnd(10)).join('')}Pass rate`,
    ...frIds.map((id) => line(id, table.get(id) ?? emptyRow())),
    '',
    line('All', totals),
    `Harness tests (D-23): ${String(harness.filter((o) => o.passed).length)}/${String(harness.length)} passed`,
  ].join('\n');
}

// ---- Running both levels ----

const OUT = 'reports/evals';
const VITEST_JSON = `${OUT}/vitest.json`;
const PLAYWRIGHT_JSON = `${OUT}/playwright.json`;

function run(args: readonly string[], env: NodeJS.ProcessEnv): void {
  // Test failures are expected while increments are open; the exit code is ignored on purpose
  // and a missing report is detected below instead.
  spawnSync('pnpm', ['exec', ...args], { env, stdio: ['ignore', 'ignore', 'inherit'] });
}

function readReport(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new Error(`${path} was not written: the runner failed before reporting (see above)`);
  }
}

function main(): number {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const env = { ...process.env, GOLDEN_SCOPE: 'all' };

  console.log('Running the reducer level (Vitest) and the UI level (Playwright, chromium-light)…');
  run(
    [
      'vitest',
      'run',
      '--project',
      'domain',
      'tests/golden/golden.cases.test.ts',
      'tests/properties/invariants.test.ts',
      '--reporter=json',
      `--outputFile=${VITEST_JSON}`,
    ],
    env,
  );
  run(['playwright', 'test', 'e2e/golden.spec.ts', '--project=chromium-light', '--reporter=json'], {
    ...env,
    PLAYWRIGHT_JSON_OUTPUT_FILE: PLAYWRIGHT_JSON,
  });

  try {
    const outcomes = [
      ...vitestOutcomes(readReport(VITEST_JSON)),
      ...playwrightOutcomes(readReport(PLAYWRIGHT_JSON)),
    ];
    const spec = parseSpec(readFileSync('docs/SPEC.md', 'utf8'));
    const frIds = [...spec.needsTest]
      .filter((id) => id.startsWith('FR-'))
      .sort((a, b) => Number(a.slice(3)) - Number(b.slice(3)));
    console.log(`\n${formatReport(frIds, outcomes)}`);
    console.log(`Raw reports: ${VITEST_JSON}, ${PLAYWRIGHT_JSON}`);
    return 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

if (import.meta.main) {
  process.exitCode = main();
}
