/**
 * Display text for the domain (FR-27 … FR-29). The only place, with view.ts, that builds
 * display strings.
 */

/** A typed entry or operand: en-US grouping in the integer part, fraction exactly as typed. */
export function formatEntry(entry: string): string {
  const point = entry.indexOf('.');
  const integer = point === -1 ? entry : entry.slice(0, point);
  const rest = point === -1 ? '' : entry.slice(point);
  return integer.replace(/\B(?=(\d{3})+$)/g, ',') + rest;
}
