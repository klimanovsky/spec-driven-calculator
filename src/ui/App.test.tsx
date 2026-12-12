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

  it.each([
    'AC, all clear',
    'backspace',
    'toggle sign',
    'divided by',
    '7',
    '8',
    '9',
    'times',
    '4',
    '5',
    '6',
    'minus',
    '1',
    '2',
    '3',
    'plus',
    '0',
    'decimal point',
    'equals',
  ])('[NFR-2] has a button with the accessible name "%s"', (name) => {
    render(<App />);
    expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });

  it('[FR-26] while editing, the secondary line is empty', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'decimal point' }));
    expect(screen.getByTestId('display-main')).toHaveTextContent('0.');
    expect(screen.getByTestId('display-secondary')).toBeEmptyDOMElement();
  });

  it('[FR-13][FR-26] = shows the result on the main line and the expression on the secondary line', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ['1', 'decimal point', '5', '0', 'plus', '1', 'equals']) {
      await user.click(screen.getByRole('button', { name }));
    }
    expect(screen.getByTestId('display-main')).toHaveTextContent(/^2\.5$/);
    expect(screen.getByTestId('display-secondary')).toHaveTextContent(/^1\.50 \+ 1 =$/);
  });

  it('[FR-23][FR-25][FR-26] division by zero shows the error, and ⌫ returns to the expression', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ['5', 'divided by', '0', 'equals']) {
      await user.click(screen.getByRole('button', { name }));
    }
    expect(screen.getByTestId('display-main')).toHaveTextContent(/^Can't divide by zero$/);
    expect(screen.getByTestId('display-secondary')).toHaveTextContent(/^5 ÷ 0 =$/);

    await user.click(screen.getByRole('button', { name: 'backspace' }));
    expect(screen.getByTestId('display-main')).toHaveTextContent(/^5 ÷ 0$/);
    expect(screen.getByTestId('display-secondary')).toBeEmptyDOMElement();
  });

  it('[NFR-8] has no axe violations', async () => {
    const { container } = render(<App />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
