import type { Digit } from './keys.ts';

/**
 * Number-entry rules (FR-5 … FR-9). An entry is the operand text exactly as typed (ADR-0004);
 * the empty string is the empty entry.
 */
const MAX_DIGITS = 12;

/** Digits that count toward FR-7: not the point, and not the leading 0 of `0.`. */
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
