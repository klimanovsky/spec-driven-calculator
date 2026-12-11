import rows from './acceptance.json' with { type: 'json' };

/**
 * One row of a SPEC §3 acceptance table (ADR-0007). `secondary` is "" for ∅.
 * Rows with `e2e: true` are replayed by Playwright through the real buttons.
 */
export interface AcceptanceRow {
  readonly id: string;
  readonly keys: string;
  readonly main: string;
  readonly secondary?: string;
  readonly e2e?: boolean;
}

function isRow(value: unknown): value is AcceptanceRow {
  if (typeof value !== 'object' || value === null) return false;
  const row: Record<string, unknown> = { ...value };
  return (
    typeof row.id === 'string' &&
    /^FR-\d+$/.test(row.id) &&
    typeof row.keys === 'string' &&
    typeof row.main === 'string' &&
    (row.secondary === undefined || typeof row.secondary === 'string') &&
    (row.e2e === undefined || typeof row.e2e === 'boolean')
  );
}

/** Validates the JSON at the parsing boundary, so the rest of the suite gets typed rows. */
export function parseAcceptance(data: unknown): readonly AcceptanceRow[] {
  if (!Array.isArray(data)) throw new Error('acceptance.json must be an array');
  return data.map((value: unknown, index) => {
    if (!isRow(value)) throw new Error(`acceptance.json row ${String(index)} is malformed`);
    return value;
  });
}

export const acceptanceRows: readonly AcceptanceRow[] = parseAcceptance(rows);
