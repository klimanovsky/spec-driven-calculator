import { describe, expect, it } from 'vitest';
import planMarkdown from '../../docs/PLAN.md?raw';
import type { Key } from '../../src/domain/keys.ts';
import { acceptanceRows, type AcceptanceRow } from './acceptance.ts';
import { parseKeys } from './parseKeys.ts';
import {
  buttonName,
  caseTitle,
  type Display,
  type Driver,
  parsePlanIncrements,
  parseScope,
  runCase,
  selectCases,
} from './runner.ts';

/** Records what it is asked to press and shows a fixed display. */
function fakeDriver(display: Display): Driver & { readonly pressed: string[] } {
  const pressed: string[] = [];
  return {
    level: 'reducer',
    pressed,
    press: (key: Key) => {
      pressed.push(key.type === 'digit' ? key.digit : key.type);
      return Promise.resolve();
    },
    pressPhysical: (name: string) => {
      pressed.push(`kbd:${name}`);
      return Promise.resolve();
    },
    read: () => Promise.resolve(display),
  };
}

const row = (fields: Partial<AcceptanceRow> = {}): AcceptanceRow => ({
  case: 'FR-2/01',
  id: 'FR-2',
  increment: 3,
  keys: '2 + 3 =',
  main: '5',
  ...fields,
});

describe('golden runner', () => {
  it('[D-23] presses the parsed keys in order and returns only the lines the case asserts', async () => {
    const driver = fakeDriver({ main: '5', secondary: '2 + 3 =' });
    expect(await runCase(driver, row())).toEqual({ main: '5' });
    expect(driver.pressed).toEqual(['2', 'operator', '3', 'equals']);
    expect(await runCase(driver, row({ secondary: '' }))).toEqual({
      main: '5',
      secondary: '2 + 3 =',
    });
  });

  it('[D-23] types keyboard cases as physical keys', async () => {
    const driver = fakeDriver({ main: '6', secondary: '' });
    await runCase(driver, row({ input: 'keyboard', keys: '2 * 3 Enter' }));
    expect(driver.pressed).toEqual(['kbd:2', 'kbd:*', 'kbd:3', 'kbd:Enter']);
  });

  it('[D-23] titles a case with all its SPEC ids, then its case id and keys', () => {
    expect(caseTitle(row({ also: ['FR-1', 'FR-29'] }))).toBe(
      '[FR-2][FR-1][FR-29] FR-2/01 · 2 + 3 =',
    );
  });

  it('[D-23] names every button as NFR-2 does', () => {
    const names = parseKeys('0 1 2 3 4 5 6 7 8 9 . + − × ÷ = ± ⌫ AC').map(buttonName);
    expect(names).toEqual([
      ...['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      'decimal point',
      'plus',
      'minus',
      'times',
      'divided by',
      'equals',
      'toggle sign',
      'backspace',
      'AC, all clear',
    ]);
  });
});

describe('golden scope', () => {
  it('[D-23] reads GOLDEN_SCOPE: unset or "active" runs started increments, "all" runs everything', () => {
    expect(parseScope(undefined)).toBe('active');
    expect(parseScope('')).toBe('active');
    expect(parseScope('active')).toBe('active');
    expect(parseScope('all')).toBe('all');
    expect(() => parseScope('some')).toThrow('GOLDEN_SCOPE must be "all" or "active"');
  });

  it('[D-23] reads increment numbers and their status from PLAN §5', () => {
    const plan = [
      '## 5. Increments',
      '',
      '| # | Branch | Goal | Spec IDs | Status |',
      '|---|---|---|---|---|',
      '| 0 | `chore/00` | Bootstrap | G-1 | Done |',
      '| 1 | `feat/01` | Entry | FR-5 | In progress |',
      '| 2 | `feat/02` | Add | FR-1 | Planned |',
      '',
      '### Next section',
      '| 9 | not | in | the | table |',
    ].join('\n');
    const { known, started } = parsePlanIncrements(plan);
    expect([...known]).toEqual([0, 1, 2]);
    expect([...started]).toEqual([0, 1]);
    expect(() => parsePlanIncrements('# no table')).toThrow('PLAN §5: no increment rows found');
  });

  it('[D-23] every golden case names an increment that PLAN §5 defines', () => {
    const { known } = parsePlanIncrements(planMarkdown);
    for (const golden of acceptanceRows) {
      expect(known.has(golden.increment), golden.case).toBe(true);
    }
  });

  const rows = [
    row({ case: 'FR-2/01', increment: 1 }),
    row({ case: 'FR-2/02', increment: 1, e2e: true }),
    row({ case: 'FR-2/03', increment: 2, e2e: true }),
    row({ case: 'FR-2/04', increment: 1, input: 'keyboard', keys: '2', e2e: true }),
  ];
  const cases = (level: Driver['level'], scope: 'all' | 'active'): string[] =>
    selectCases(rows, { level, scope, started: new Set([1]) }).map((r) => r.case);

  it('[D-23] scope "all" selects every case the level can type', () => {
    expect(cases('reducer', 'all')).toEqual(['FR-2/01', 'FR-2/02', 'FR-2/03']);
    expect(cases('ui', 'all')).toEqual(['FR-2/01', 'FR-2/02', 'FR-2/03', 'FR-2/04']);
  });

  it('[D-23] scope "active" selects started increments, and at UI level only e2e cases', () => {
    expect(cases('reducer', 'active')).toEqual(['FR-2/01', 'FR-2/02']);
    expect(cases('ui', 'active')).toEqual(['FR-2/02', 'FR-2/04']);
  });
});
