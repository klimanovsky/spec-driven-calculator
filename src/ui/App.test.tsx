import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../tests/support/axe.ts';
import { App } from './App.tsx';

describe('App', () => {
  it('[FR-26] shows 0 on the display at start', () => {
    render(<App />);
    expect(screen.getByRole('status', { name: 'Display' })).toHaveTextContent('0');
  });

  it('[FR-5][FR-27] pressing digit buttons shows the formatted entry on the main line', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const digit of ['1', '2', '3', '4']) {
      await user.click(screen.getByRole('button', { name: digit }));
    }
    expect(screen.getByTestId('display-main')).toHaveTextContent('1,234');
  });

  it('[NFR-8] has no axe violations', async () => {
    const { container } = render(<App />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
