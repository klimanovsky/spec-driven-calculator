import { describe, expect, it } from 'vitest';
import planMarkdown from '../../docs/PLAN.md?raw';
import { acceptanceRows } from './acceptance.ts';
import { reducerDriver } from './reducerDriver.ts';
import {
  caseTitle,
  expectedOf,
  parsePlanIncrements,
  parseScope,
  runCase,
  selectCases,
} from './runner.ts';

/**
 * Golden cases at the reducer level (ADR-0007, ADR-0010). `pnpm test` runs the cases of started
 * increments (PLAN §5), so the gates stay green while later increments' rows wait; `pnpm evals`
 * sets GOLDEN_SCOPE=all and runs every case for the pass-rate report. Not-yet-due cases are not
 * registered at all: nothing here is skipped.
 */
const cases = selectCases(acceptanceRows, {
  level: 'reducer',
  // Vitest exposes the process environment on import.meta.env.
  scope: parseScope(import.meta.env.GOLDEN_SCOPE),
  started: parsePlanIncrements(planMarkdown).started,
});

describe('golden cases (reducer level)', () => {
  it('[D-23] the reducer driver starts from the initial state and has no keyboard', async () => {
    expect(await reducerDriver().read()).toEqual({ main: '0', secondary: '' });
    await expect(reducerDriver().pressPhysical('Enter')).rejects.toThrow('no keyboard');
  });

  for (const row of cases) {
    it(caseTitle(row), async () => {
      expect(await runCase(reducerDriver(), row)).toEqual(expectedOf(row));
    });
  }
});
