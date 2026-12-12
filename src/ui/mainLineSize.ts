/**
 * The main line's font size as a CSS value (NFR-12, code review R1 on PR #15): as large as lets
 * the text fill the display's width, between 1.5 rem and 2.5 rem. A JetBrains Mono glyph is
 * 0.6 em wide, so n glyphs fit in the display (a size container, `100cqi` = its content width)
 * at 100cqi / 0.6 / n. Below the minimum the line wraps, never clipped. The deliverables' formula
 * used the length alone and wrapped at full size at 320 px. The maths is in CSS, not JS floats.
 */
export function mainLineSize(text: string): string {
  const glyphs = Math.max(1, text.length);
  return `clamp(1.5rem, calc(100cqi / 0.6 / ${String(glyphs)}), 2.5rem)`;
}
