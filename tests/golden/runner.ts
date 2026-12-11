import type { Key } from '../../src/domain/keys.ts';
import type { AcceptanceRow, Input } from './acceptance.ts';
import { parseKeys } from './parseKeys.ts';
import { parsePhysicalKeys } from './physicalKeys.ts';

/**
 * The one golden runner (ADR-0010). It knows the case notation and what to compare; a Driver
 * knows how to press keys and read the display at one level: the domain reducer (Vitest,
 * golden.cases.test.ts) or the real UI (Playwright, e2e/golden.spec.ts). Like a JUnit test
 * template with two implementations of a port interface.
 */
export type Level = 'reducer' | 'ui';

export interface Display {
  readonly main: string;
  readonly secondary: string;
}

export interface Driver {
  readonly level: Level;
  press(key: Key): Promise<void>;
  /** A `KeyboardEvent.key` name (FR-30). Only the UI level has a keyboard. */
  pressPhysical(name: string): Promise<void>;
  read(): Promise<Display>;
}

/** The lines a case asserts: always the main line, the secondary line when the SPEC gives one. */
export type Observed = Pick<Display, 'main'> & Partial<Pick<Display, 'secondary'>>;

export function expectedOf(row: AcceptanceRow): Observed {
  return row.secondary === undefined
    ? { main: row.main }
    : { main: row.main, secondary: row.secondary };
}

export async function play(driver: Driver, input: Input, keys: string): Promise<Display> {
  if (input === 'keyboard') {
    for (const name of parsePhysicalKeys(keys)) await driver.pressPhysical(name);
  } else {
    for (const key of parseKeys(keys)) await driver.press(key);
  }
  return driver.read();
}

/** Plays a case from the driver's current state; compare the result with `expectedOf(row)`. */
export async function runCase(driver: Driver, row: AcceptanceRow): Promise<Observed> {
  const shown = await play(driver, row.input ?? 'buttons', row.keys);
  return row.secondary === undefined
    ? { main: shown.main }
    : { main: shown.main, secondary: shown.secondary };
}

/** `[FR-2][FR-1] FR-2/01 · 2 + 3 × 4 =`: IDs first (SPEC §6 tagging), then the case id. */
export function caseTitle(row: AcceptanceRow): string {
  const tags = [row.id, ...(row.also ?? [])].map((id) => `[${id}]`).join('');
  return `${tags} ${row.case} · ${row.keys}`;
}

const OPERATOR_NAMES = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' } as const;

/** The accessible name of the button for a key (NFR-2); the UI driver clicks by this name. */
export function buttonName(key: Key): string {
  switch (key.type) {
    case 'digit':
      return key.digit;
    case 'point':
      return 'decimal point';
    case 'operator':
      return OPERATOR_NAMES[key.op];
    case 'equals':
      return 'equals';
    case 'sign':
      return 'toggle sign';
    case 'backspace':
      return 'backspace';
    case 'clear':
      return 'AC, all clear';
    default:
      return assertNever(key);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unexpected value ${JSON.stringify(value)}`);
}

// ---- Scope: which cases run (ADR-0010) ----

/** `active` (default): cases of increments that are In progress or Done. `all`: every case. */
export type Scope = 'all' | 'active';

export function parseScope(value: unknown): Scope {
  if (value === undefined || value === '' || value === 'active') return 'active';
  if (value === 'all') return 'all';
  throw new Error('GOLDEN_SCOPE must be "all" or "active"');
}

export interface PlanIncrements {
  readonly known: ReadonlySet<number>;
  readonly started: ReadonlySet<number>;
}

/**
 * Reads PLAN §5 `| # | Branch | Goal | Spec IDs | Status |`. Same rule as G-3 (scripts/trace.ts):
 * In progress or Done means started. Takes the Markdown as a string, because Vitest loads it with
 * `?raw` and Playwright with `readFileSync`.
 */
export function parsePlanIncrements(markdown: string): PlanIncrements {
  const section = /^## 5\. Increments$([\s\S]*?)^#{2,3} /m.exec(markdown)?.[1] ?? '';
  const rows = section.split('\n').filter((line) => /^\|\s*\d+\s*\|/.test(line));
  if (rows.length === 0) throw new Error('PLAN §5: no increment rows found');
  const known = new Set<number>();
  const started = new Set<number>();
  for (const line of rows) {
    const cells = line.split('|').map((cell) => cell.trim());
    // A row starts with "|", so cells[0] is empty and cells[1] is the number; the regex above
    // guarantees it is digits, so the conversion is exact.
    const number = Number.parseInt(cells[1] ?? '', 10);
    known.add(number);
    if (['In progress', 'Done'].includes(cells.at(-2) ?? '')) started.add(number);
  }
  return { known, started };
}

export interface Selection {
  readonly level: Level;
  readonly scope: Scope;
  readonly started: ReadonlySet<number>;
}

/**
 * The cases a level runs. The reducer has no keyboard, so keyboard cases are UI-only. In the
 * gates (scope `active`) the UI level replays only rows marked `e2e`, as ADR-0007 specifies.
 */
export function selectCases(
  rows: readonly AcceptanceRow[],
  { level, scope, started }: Selection,
): readonly AcceptanceRow[] {
  return rows.filter((row) => {
    if (level === 'reducer' && row.input === 'keyboard') return false;
    if (scope === 'all') return true;
    return started.has(row.increment) && (level === 'reducer' || row.e2e === true);
  });
}
