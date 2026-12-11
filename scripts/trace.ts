/**
 * G-3 spec traceability (SPEC §6, QUALITY-GATES §2). Run with `pnpm trace`; Node runs this file
 * directly through its built-in type stripping (https://nodejs.org/api/typescript.html).
 *
 * Fails when:
 *  1. an FR, or an NFR verified by T, belongs to an increment that is In progress or Done in
 *     PLAN §5 and no test is tagged with its ID (IDs of Planned increments are listed, not required);
 *  2. a Decision that is Accepted, Proposed or Pending verification is not referenced by any FR,
 *     NFR or gate;
 *  3. a test (or golden row) cites an ID that the SPEC does not define;
 *  4. PLAN §5 names an ID the SPEC does not define, or has an unknown status.
 */
import { globSync, readFileSync } from 'node:fs';
import { RUN_TEST_GLOBS, TEST_LIKE_GLOBS, unrunTestFiles } from './test-globs.ts';

const ID_FAMILIES = 'SRC|DL|FR|NFR|D|G|Q';
const ID = new RegExp(`\\b(?:${ID_FAMILIES})-\\d+\\b`, 'g');
// "FR-1 … FR-32", "NFR-2…8", "G-1 ... G-5"
const ID_RANGE = new RegExp(
  `\\b(${ID_FAMILIES})-(\\d+)\\s*(?:…|\\.\\.\\.)\\s*(?:\\1-)?(\\d+)\\b`,
  'g',
);
const ACTIVE_DECISION = new Set(['Accepted', 'Proposed', 'Pending verification']);
const STARTED = new Set(['In progress', 'Done']);
const PLAN_STATUSES = new Set(['Planned', ...STARTED]);

export interface SpecIndex {
  /** Every ID the SPEC defines (any family). */
  readonly defined: ReadonlySet<string>;
  /** FRs, and NFRs verified by T, that are not withdrawn: each needs a tagged test. */
  readonly needsTest: ReadonlySet<string>;
  /** Decision ID → status. */
  readonly decisions: ReadonlyMap<string, string>;
  /** Decision IDs referenced from FR, NFR or gate text. */
  readonly referencedDecisions: ReadonlySet<string>;
}

export interface PlanIndex {
  /** IDs of increments that are In progress or Done. */
  readonly started: ReadonlySet<string>;
  /** IDs named by any increment. */
  readonly all: ReadonlySet<string>;
  readonly errors: readonly string[];
}

export interface TraceReport {
  readonly errors: readonly string[];
  readonly required: readonly string[];
  readonly covered: readonly string[];
  readonly planned: readonly string[];
}

/** All IDs in a piece of text, with ranges such as `FR-15 … FR-18` expanded. */
export function extractIds(text: string): string[] {
  const ids = new Set<string>();
  for (const [, family, from, to] of text.matchAll(ID_RANGE)) {
    for (let n = Number(from); n <= Number(to); n++) ids.add(`${family ?? ''}-${String(n)}`);
  }
  for (const [id] of text.matchAll(ID)) ids.add(id);
  return [...ids];
}

/** Splits a Markdown table row into cells. Cells are separated by " | ", so `|x|` inside a cell survives. */
export function tableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|\s?/, '')
    .replace(/\s?\|$/, '')
    .split(/\s\|\s/)
    .map((cell) => cell.trim());
}

export function parseSpec(markdown: string): SpecIndex {
  const defined = new Set<string>();
  const needsTest = new Set<string>();
  const decisions = new Map<string, string>();
  const referencedDecisions = new Set<string>();
  const referenceFrom = (text: string): void => {
    for (const id of extractIds(text)) if (id.startsWith('D-')) referencedDecisions.add(id);
  };

  let currentFr: { id: string; text: string } | undefined;
  const closeFr = (): void => {
    if (currentFr === undefined) return;
    if (!currentFr.text.includes('Withdrawn')) needsTest.add(currentFr.id);
    referenceFrom(currentFr.text);
    currentFr = undefined;
  };

  for (const line of markdown.split('\n')) {
    const frHeader = /^\*\*(FR-\d+)\b/.exec(line);
    if (frHeader?.[1] !== undefined) {
      closeFr();
      defined.add(frHeader[1]);
      currentFr = { id: frHeader[1], text: line };
      continue;
    }
    if (line.startsWith('#')) closeFr();
    if (currentFr !== undefined) currentFr.text += `\n${line}`;

    const rowId = new RegExp(`^\\|\\s*((?:${ID_FAMILIES})-\\d+)\\s*\\|`).exec(line)?.[1];
    if (rowId === undefined) continue;
    defined.add(rowId);
    const cells = tableCells(line);
    const withdrawn = line.includes('Withdrawn');
    if (rowId.startsWith('NFR-')) {
      const verified = cells.at(-1) ?? '';
      if (!withdrawn && /\bT\b/.test(verified)) needsTest.add(rowId);
      referenceFrom(line);
    } else if (rowId.startsWith('G-')) {
      referenceFrom(line);
    } else if (rowId.startsWith('D-')) {
      decisions.set(rowId, cells.at(-2) ?? '');
    }
  }
  closeFr();
  return { defined, needsTest, decisions, referencedDecisions };
}

/** Reads the increments table in PLAN §5: `| # | Branch | Goal | Spec IDs | Status |`. */
export function parsePlan(markdown: string): PlanIndex {
  const started = new Set<string>();
  const all = new Set<string>();
  const errors: string[] = [];
  const section = /^## 5\. Increments$([\s\S]*?)^#{2,3} /m.exec(markdown)?.[1] ?? '';
  const rows = section.split('\n').filter((line) => /^\|\s*\d+\s*\|/.test(line));
  if (rows.length === 0) errors.push('PLAN §5: no increment rows found');
  for (const row of rows) {
    const cells = tableCells(row);
    const [number] = cells;
    const status = cells.at(-1) ?? '';
    const ids = extractIds(cells.at(-2) ?? '');
    if (!PLAN_STATUSES.has(status)) {
      errors.push(`PLAN §5: increment ${number ?? '?'} has unknown status "${status}"`);
    }
    for (const id of ids) {
      all.add(id);
      if (STARTED.has(status)) started.add(id);
    }
  }
  return { started, all, errors };
}

// `it(`, `test(`, `describe(`, optionally with `.each(…)`, `.for(…)` or `.prop(…)` (two levels of
// nested parentheses inside), followed by a string title that starts with one or more [ID] tags.
const NESTED_ARGS = String.raw`\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)`;
const TEST_TITLE = new RegExp(
  String.raw`\b(?:it|test|describe)(?:\.(?:each|for|prop)${NESTED_ARGS})?\s*\(\s*(['"\x60])((?:\[[A-Z]+-\d+\])+)`,
  'g',
);

/** IDs cited at the start of test titles: `it('[FR-11][FR-12] …')`, `it.each(rows)('[NFR-2] %s')`. */
export function citedIds(testSource: string): string[] {
  const ids: string[] = [];
  for (const [, , tags] of testSource.matchAll(TEST_TITLE)) {
    ids.push(...(tags?.match(/[A-Z]+-\d+/g) ?? []));
  }
  return ids;
}

export function trace(
  spec: SpecIndex,
  plan: PlanIndex,
  cited: readonly string[],
  unrunFiles: readonly string[] = [],
): TraceReport {
  const errors = [
    ...plan.errors,
    ...unrunFiles.map(
      (file) => `${file} is a test file that no test project runs (scripts/test-globs.ts)`,
    ),
  ];
  const citedSet = new Set(cited);

  for (const id of [...citedSet].sort(compareIds)) {
    if (!spec.defined.has(id)) errors.push(`A test cites ${id}, which the SPEC does not define`);
  }
  for (const id of [...plan.all].sort(compareIds)) {
    if (!spec.defined.has(id)) errors.push(`PLAN §5 names ${id}, which the SPEC does not define`);
  }
  for (const [id, status] of spec.decisions) {
    if (ACTIVE_DECISION.has(status) && !spec.referencedDecisions.has(id)) {
      errors.push(`${id} (${status}) is not referenced by any FR, NFR or gate`);
    }
  }

  const needed = [...spec.needsTest].sort(compareIds);
  const required = needed.filter((id) => plan.started.has(id));
  const covered = required.filter((id) => citedSet.has(id));
  for (const id of required) {
    if (!citedSet.has(id)) errors.push(`${id} is in a started increment but has no tagged test`);
  }
  const planned = needed.filter((id) => !plan.started.has(id) && !citedSet.has(id));
  return { errors, required, covered, planned };
}

function compareIds(a: string, b: string): number {
  const [fa = '', na = '0'] = a.split('-');
  const [fb = '', nb = '0'] = b.split('-');
  return fa === fb ? Number(na) - Number(nb) : fa.localeCompare(fb);
}

/** IDs from golden rows: their titles are built at runtime, so they're read from the JSON. */
export function goldenIds(json: string): string[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) return [];
  return data.flatMap((row: unknown) =>
    typeof row === 'object' && row !== null && 'id' in row && typeof row.id === 'string'
      ? [row.id]
      : [],
  );
}

function main(): number {
  const spec = parseSpec(readFileSync('docs/SPEC.md', 'utf8'));
  const plan = parsePlan(readFileSync('docs/PLAN.md', 'utf8'));
  // Only files a test project runs count toward G-3; stray test files are an error (R1, PR #1).
  const files = globSync(RUN_TEST_GLOBS);
  const cited = [
    ...files.flatMap((file) => citedIds(readFileSync(file, 'utf8'))),
    ...goldenIds(readFileSync('tests/golden/acceptance.json', 'utf8')),
  ];
  const report = trace(spec, plan, cited, unrunTestFiles(globSync(TEST_LIKE_GLOBS)));

  console.log('G-3 traceability');
  console.log(
    `  test files scanned: ${String(files.length)}, ID citations: ${String(cited.length)}`,
  );
  console.log(
    `  required now (FR / NFR-T in started increments): ${String(report.covered.length)}/${String(report.required.length)} covered`,
  );
  console.log(`  planned for later increments: ${report.planned.join(', ') || 'none'}`);
  if (report.errors.length > 0) {
    console.error(`FAIL (${String(report.errors.length)}):`);
    for (const error of report.errors) console.error(`  - ${error}`);
    return 1;
  }
  console.log('OK');
  return 0;
}

if (import.meta.main) {
  process.exitCode = main();
}
