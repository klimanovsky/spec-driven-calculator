/**
 * Display text for the domain (FR-27 … FR-29). The only place, with view.ts, that builds
 * display strings.
 */

/** A typed entry or operand: en-US grouping in the integer part, fraction exactly as typed. */
export function formatEntry(entry: string): string {
  throw new Error(`formatEntry: not implemented (${entry})`);
}
