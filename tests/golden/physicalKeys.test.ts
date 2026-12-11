import { describe, expect, it } from 'vitest';
import { parsePhysicalKeys } from './physicalKeys.ts';

describe('parsePhysicalKeys (golden keyboard notation)', () => {
  it('[D-23] splits a run of digits, points and commas into one key per character', () => {
    expect(parsePhysicalKeys('12.5,')).toEqual(['1', '2', '.', '5', ',']);
  });

  it.each(['+', '-', '*', 'x', 'X', '/', 'Enter', '=', 'Backspace', 'Escape', 'Delete', 'F9'])(
    '[D-23] keeps the FR-30 key name %s as one key',
    (name) => {
      expect(parsePhysicalKeys(name)).toEqual([name]);
    },
  );

  it('[D-23] parses a sequence, ignoring extra spaces', () => {
    expect(parsePhysicalKeys(' 2  *  3 Enter ')).toEqual(['2', '*', '3', 'Enter']);
  });

  it.each(['Tab', 'a', '−', '%', 'enter'])(
    '[D-23] rejects %s, which FR-30 does not map',
    (name) => {
      expect(() => parsePhysicalKeys(name)).toThrow(`Unknown physical key "${name}"`);
    },
  );
});
