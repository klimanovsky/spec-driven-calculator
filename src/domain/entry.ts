import type { Digit } from './keys.ts';

/**
 * Number-entry rules (FR-5 … FR-9). An entry is the operand text exactly as typed (ADR-0004);
 * the empty string is the empty entry.
 */
const MAX_DIGITS = 12;

/** True when the text has no non-zero digit: `''`, `0`, `-0.`, `0.00`. */
function isZeroText(entry: string): boolean {
  return !/[1-9]/.test(entry);
}

/** Digits that count toward FR-7: not the sign, not the point, and not the leading 0 of `0.`. */
function digitCount(entry: string): number {
  const unsigned = entry.startsWith('-') ? entry.slice(1) : entry;
  const counted = unsigned.startsWith('0.') ? unsigned.slice(2) : unsigned.replace('.', '');
  return counted.length;
}

/** FR-5: append a digit; a digit replaces an entry of exactly `0` or `−0`. FR-7: at most 12. */
export function appendDigit(entry: string, digit: Digit): string {
  if (digitCount(entry) >= MAX_DIGITS) return entry;
  if (entry === '0') return digit;
  if (entry === '-0') return `-${digit}`;
  return entry + digit;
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
  if (isZeroText(entry)) return entry;
  return entry.startsWith('-') ? entry.slice(1) : `-${entry}`;
}

/** FR-20: remove the last character. FR-21: a sign left with no digits goes too. */
export function removeLast(entry: string): string {
  const left = entry.slice(0, -1);
  return left === '-' ? '' : left;
}

/**
 * FR-8: the operand an entry becomes when an operator or `=` is pressed: no trailing point, and no
 * minus sign on a value of zero.
 */
export function completeEntry(entry: string): string {
  const operand = entry.endsWith('.') ? entry.slice(0, -1) : entry;
  return isZeroText(operand) ? operand.replace(/^-/, '') : operand;
}
