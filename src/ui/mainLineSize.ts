/** NFR-12 / §4.2: the main line's full size, its minimum, and the length that still fits at full size. */
const MAX_REM = 2.5;
const MIN_REM = 1.5;
const FULL_SIZE_CHARS = 11;

/**
 * The main line's font size in rem (NFR-12): full size up to 11 characters, then shrinking in
 * proportion to the length, down to the minimum. Longer text wraps at the minimum, never clipped.
 * Presentation maths on a string length, so it lives in the UI, not the domain (CLAUDE.md).
 */
export function mainLineSize(text: string): number {
  if (text.length <= FULL_SIZE_CHARS) return MAX_REM;
  return Math.max(MIN_REM, (MAX_REM * FULL_SIZE_CHARS) / text.length);
}
