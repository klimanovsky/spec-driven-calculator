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

  it('[D-30] the keys follow the §4.2 layout, row by row, with an empty cell after AC', () => {
    render(<App />);
    const keypad = screen.getByRole('group', { name: 'Keypad' });
    const cells = [...keypad.children].map((cell) => cell.getAttribute('aria-label') ?? '(empty)');
    expect(cells).toEqual([
      ...['AC, all clear', '(empty)', 'backspace', 'divided by'],
      ...['7', '8', '9', 'times'],
      ...['4', '5', '6', 'minus'],
      ...['1', '2', '3', 'plus'],
      ...['toggle sign', '0', 'decimal point', 'equals'],
    ]);
  });

  const OPERATORS = ['divided by', 'times', 'minus', 'plus'];
  const pressedOf = (name: string) =>
    screen.getByRole('button', { name }).getAttribute('aria-pressed');

  it('[NFR-26] no operator is active at start; operator keys carry aria-pressed="false"', () => {
    render(<App />);
    expect(OPERATORS.map(pressedOf)).toEqual(['false', 'false', 'false', 'false']);
  });

  it('[NFR-26] the operator the expression ends with is pressed; others are not', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ['2', 'times']) await user.click(screen.getByRole('button', { name }));
    expect(OPERATORS.map(pressedOf)).toEqual(['false', 'true', 'false', 'false']);

    await user.click(screen.getByRole('button', { name: 'minus' }));
    expect(OPERATORS.map(pressedOf)).toEqual(['false', 'false', 'true', 'false']);

    await user.click(screen.getByRole('button', { name: '3' }));
    expect(OPERATORS.map(pressedOf)).toEqual(['false', 'false', 'false', 'false']);
  });

  it('[NFR-26] after = no operator is active', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ['2', 'plus', '3', 'equals', 'plus']) {
      await user.click(screen.getByRole('button', { name }));
    }
    expect(pressedOf('plus')).toBe('true');
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: 'equals' }));
    expect(OPERATORS.map(pressedOf)).toEqual(['false', 'false', 'false', 'false']);
  });

  it('[NFR-26] keys other than operators are not toggle buttons', () => {
    render(<App />);
    for (const name of ['7', 'equals', 'AC, all clear', 'toggle sign']) {
      expect(screen.getByRole('button', { name })).not.toHaveAttribute('aria-pressed');
    }
  });

  it('[NFR-12] the main line shrinks with its length, from 2.5 rem to 1.5 rem', async () => {
    const user = userEvent.setup();
    render(<App />);
    const main = screen.getByTestId('display-main');
    expect(main.style.fontSize).toBe('2.5rem');
    for (const name of '999999999999'.split('')) {
      await user.click(screen.getByRole('button', { name }));
    }
    await user.click(screen.getByRole('button', { name: 'times' }));
    for (const name of '999999999999'.split('')) {
      await user.click(screen.getByRole('button', { name }));
    }
    expect(main.style.fontSize).toBe('1.5rem');
  });

  it('[FR-23][FR-26] the error message uses the error token', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ['5', 'divided by', '0', 'equals']) {
      await user.click(screen.getByRole('button', { name }));
    }
    expect(screen.getByTestId('display-main')).toHaveClass('text-error');
  });
});
