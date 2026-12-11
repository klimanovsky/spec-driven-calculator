import type { Digit } from './keys.ts';

/**
 * Number-entry rules (FR-5 … FR-9). An entry is the operand text exactly as typed (ADR-0004);
 * the empty string is the empty entry.
 */
const MAX_DIGITS = 12;

/** Digits in the entry; the point does not count. */
function digitCount(entry: string): number {
  return entry.replace('.', '').length;
}

export function appendDigit(entry: string, digit: Digit): string {
  if (digitCount(entry) >= MAX_DIGITS) return entry;
  return entry === '0' ? digit : entry + digit;
}

export function appendPoint(entry: string): string {
  if (entry.includes('.')) return entry;
  return entry === '' ? '0.' : entry + '.';
}
