/**
 * Turns a keyboard case's key string into `KeyboardEvent.key` names (FR-30, ADR-0010).
 * Tokens are separated by spaces. A run of digits, points and commas (`12.5`) is one key per
 * character; any other token must be a key name from the FR-30 mapping table.
 */
const NAMED: ReadonlySet<string> = new Set([
  '+',
  '-',
  '*',
  'x',
  'X',
  '/',
  'Enter',
  '=',
  'Backspace',
  'Escape',
  'Delete',
  'F9',
]);

export function parsePhysicalKeys(keys: string): string[] {
  return keys
    .split(/\s+/)
    .filter((token) => token !== '')
    .flatMap((token): string[] => {
      // ASCII digits, points and commas only, so matching one character at a time is safe.
      if (/^[0-9.,]+$/.test(token)) return token.match(/[0-9.,]/g) ?? [];
      if (NAMED.has(token)) return [token];
      throw new Error(`Unknown physical key "${token}"`);
    });
}
