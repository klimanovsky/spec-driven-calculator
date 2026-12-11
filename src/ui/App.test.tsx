import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../tests/support/axe.ts';
import { App } from './App.tsx';

describe('App (walking skeleton)', () => {
  it('[FR-26] shows 0 on the display at start', () => {
    render(<App />);
    expect(screen.getByRole('status', { name: 'Display' })).toHaveTextContent('0');
  });

  it('[NFR-8] has no axe violations', async () => {
    const { container } = render(<App />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
