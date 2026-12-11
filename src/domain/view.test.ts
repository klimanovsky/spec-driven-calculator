import { describe, expect, it } from 'vitest';
import { initialState } from './state.ts';
import { view } from './view.ts';

describe('view (skeleton, ADR-0004)', () => {
  it('[FR-26] the empty expression shows 0 on the main line and nothing on the secondary line', () => {
    expect(view(initialState)).toEqual({ main: '0', secondary: '' });
  });
});
