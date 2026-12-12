import { Dec } from './decimal.ts';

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

/** FR-28: fixed notation for 0 and 10⁻⁶ ≤ |x| < 10¹², scientific notation otherwise. */
const FIXED_MIN = Dec.parse('1e-6');
const FIXED_LIMIT = Dec.parse('1e12');

function unsignedText(magnitude: Dec): string {
  const fixed = magnitude.isZero() || (magnitude.gte(FIXED_MIN) && magnitude.lt(FIXED_LIMIT));
  return fixed ? formatEntry(magnitude.toFixed()) : magnitude.toExponential();
}

/**
 * FR-28: a result, already rounded to 12 significant digits (FR-4), in fixed or scientific
 * notation. FR-29: a negative number has U+2212 directly before its digits; zero, even decimal.js
 * `-0`, has no sign.
 */
export function formatResult(value: Dec): string {
  const text = unsignedText(value.abs());
  return value.isNegative() && !value.isZero() ? `−${text}` : text;
}
