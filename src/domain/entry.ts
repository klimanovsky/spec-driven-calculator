import type { Digit } from './keys.ts';

/**
 * Number-entry rules (FR-5 … FR-9). An entry is the operand text exactly as typed (ADR-0004);
 * the empty string is the empty entry.
 */
const MAX_DIGITS = 12;

/**
 * Digits that count toward FR-7: not the point, and not the leading 0 of `0.`. Counts characters,
 * so Increment 5 (±, FR-9) must exclude the sign and exempt `−0.` too (review R2, deferred).
 */
function digitCount(entry: string): number {
  const counted = entry.startsWith('0.') ? entry.slice(2) : entry.replace('.', '');
  return counted.length;
}

export function appendDigit(entry: string, digit: Digit): string {
  if (digitCount(entry) >= MAX_DIGITS) return entry;
  return entry === '0' ? digit : entry + digit;
}

export function appendPoint(entry: string): string {
  if (entry.includes('.')) return entry;
  return entry === '' ? '0.' : entry + '.';
}

/**
 * FR-9: flip the sign of the entry; nothing on an empty entry or one whose value is zero. The text
 * keeps an ASCII `-`, which decimal.js parses; format.ts shows it as U+2212 (FR-29).
 */
export function toggleSign(entry: string): string {
  if (!/[1-9]/.test(entry)) return entry;
  return entry.startsWith('-') ? entry.slice(1) : `-${entry}`;
}

/** FR-8: the operand an entry becomes when an operator or `=` is pressed. */
export function completeEntry(entry: string): string {
  return entry.endsWith('.') ? entry.slice(0, -1) : entry;
}
