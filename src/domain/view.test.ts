import { describe, expect, it } from 'vitest';
import { initialState } from './state.ts';
import { view } from './view.ts';

describe('view', () => {
  it('[FR-26] the empty expression shows 0 on the main line and nothing on the secondary line', () => {
    expect(view(initialState)).toEqual({ main: '0', secondary: '' });
  });

  it('[FR-26][FR-27] while editing, the main line shows the formatted entry: 1234 shows 1,234', () => {
    expect(view({ kind: 'editing', terms: [], entry: '1234' })).toEqual({
      main: '1,234',
      secondary: '',
    });
  });
});
