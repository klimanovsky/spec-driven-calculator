import { describe, expect, it } from 'vitest';
import { mainLineSize } from './mainLineSize.ts';

describe('mainLineSize', () => {
  it.each<[string, string, string]>([
    ['one character', '0', 'clamp(1.5rem, calc(100cqi / 0.6 / 1), 2.5rem)'],
    ['11 characters', '123,456,789', 'clamp(1.5rem, calc(100cqi / 0.6 / 11), 2.5rem)'],
    [
      'an expression with operators',
      '−999,999,999,999 ×',
      'clamp(1.5rem, calc(100cqi / 0.6 / 18), 2.5rem)',
    ],
  ])(
    '[NFR-12] %s: the text fills the display width (0.6 em a glyph), between 1.5 and 2.5 rem',
    (_label, text, size) => {
      expect(mainLineSize(text)).toBe(size);
    },
  );

  it('[NFR-12] the empty string is sized as one character (no division by zero)', () => {
    expect(mainLineSize('')).toBe('clamp(1.5rem, calc(100cqi / 0.6 / 1), 2.5rem)');
  });
});
