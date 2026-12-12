import type { Dec } from './decimal.ts';

/**
 * Display text for the domain (FR-27 … FR-29). The only place, with view.ts, that builds
 * display strings.
 */

/**
 * A typed entry or operand: en-US grouping in the integer part, fraction exactly as typed (FR-27),
 * and a minus sign as U+2212 directly before the digits (FR-29).
 */
export function formatEntry(entry: string): string {
  const negative = entry.startsWith('-');
  const unsigned = negative ? entry.slice(1) : entry;
  const point = unsigned.indexOf('.');
  const integer = point === -1 ? unsigned : unsigned.slice(0, point);
  const rest = point === -1 ? '' : unsigned.slice(point);
  return (negative ? '−' : '') + integer.replace(/\B(?=(\d{3})+$)/g, ',') + rest;
}

/**
 * FR-28, fixed notation (Increment 2; scientific notation comes with Increment 6). FR-29: a
 * negative number has U+2212 directly before its digits; zero, even decimal.js `-0`, has no sign.
 */
export function formatResult(value: Dec): string {
  const digits = formatEntry(value.abs().toFixed());
  return value.isNegative() && !value.isZero() ? `−${digits}` : digits;
}
