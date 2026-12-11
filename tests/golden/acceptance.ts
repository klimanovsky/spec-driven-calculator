import rows from './acceptance.json' with { type: 'json' };

/** How a case is typed: on-screen buttons (default) or physical keys (FR-30, UI level only). */
export type Input = 'buttons' | 'keyboard';

/**
 * One golden case: a SPEC §3 acceptance-table row, or an FR-30 keyboard replay of one
 * (ADR-0007, ADR-0010). Optional fields are absent rather than undefined.
 */
export interface AcceptanceRow {
  /** Unique case id, `<id>/<NN>`, e.g. `FR-2/01`. */
  readonly case: string;
  /** The FR whose acceptance table the row comes from. G-3 counts it (scripts/trace.ts). */
  readonly id: string;
  /** Other FRs the row also verifies (reported by `pnpm evals`, not counted by G-3). */
  readonly also?: readonly string[];
  /** PLAN §5 increment whose code makes the row pass; it runs in the gates once that starts. */
  readonly increment: number;
  readonly input?: Input;
  readonly keys: string;
  readonly main: string;
  /** Expected secondary line; "" for ∅. Absent when the SPEC table has no such column. */
  readonly secondary?: string;
  /** Replayed by the gated Playwright suite (`pnpm test:e2e`) once its increment starts. */
  readonly e2e?: boolean;
}

const FR_ID = /^FR-\d+$/;

function isRow(value: unknown): value is AcceptanceRow {
  if (typeof value !== 'object' || value === null) return false;
  const row: Record<string, unknown> = { ...value };
  const { id, also } = row;
  return (
    typeof id === 'string' &&
    FR_ID.test(id) &&
    typeof row.case === 'string' &&
    row.case.startsWith(`${id}/`) &&
    /\/\d{2}$/.test(row.case) &&
    typeof row.increment === 'number' &&
    Number.isInteger(row.increment) &&
    row.increment >= 1 &&
    (also === undefined ||
      (Array.isArray(also) &&
        also.every((other: unknown) => typeof other === 'string' && FR_ID.test(other)) &&
        !also.includes(id))) &&
    (row.input === undefined || row.input === 'buttons' || row.input === 'keyboard') &&
    typeof row.keys === 'string' &&
    typeof row.main === 'string' &&
    (row.secondary === undefined || typeof row.secondary === 'string') &&
    (row.e2e === undefined || typeof row.e2e === 'boolean')
  );
}

/** Validates the JSON at the parsing boundary, so the rest of the suite gets typed rows. */
export function parseAcceptance(data: unknown): readonly AcceptanceRow[] {
  if (!Array.isArray(data)) throw new Error('acceptance.json must be an array');
  const seen = new Set<string>();
  return data.map((value: unknown, index) => {
    if (!isRow(value)) throw new Error(`acceptance.json row ${String(index)} is malformed`);
    if (seen.has(value.case)) throw new Error(`acceptance.json has a duplicate case ${value.case}`);
    seen.add(value.case);
    return value;
  });
}

export const acceptanceRows: readonly AcceptanceRow[] = parseAcceptance(rows);
