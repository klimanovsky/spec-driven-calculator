import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { toKey } from '../domain/keymap.ts';
import { App } from './App.tsx';
import { KEYPAD_CELLS, type KeySpec } from './keyLayout.ts';

/** Every key of the layout, without the empty cell. */
const KEYS = KEYPAD_CELLS.filter((cell): cell is KeySpec => cell !== 'empty');

const main = (): HTMLElement => screen.getByTestId('display-main');

/** Presses physical keys on the page, as a user would with nothing focused. */
const type = (...keys: string[]): void => {
  for (const key of keys) fireEvent.keyDown(window, { key });
};

describe('keyboard', () => {
  it.each<[string, string[], string]>([
    ['digits', ['1', '2', '3'], '123'],
    ['.', ['.'], '0.'],
    [',', ['1', ','], '1.'],
    ['+', ['2', '+'], '2 +'],
    ['-', ['2', '-'], '2 −'],
    ['*', ['2', '*'], '2 ×'],
    ['x', ['2', 'x'], '2 ×'],
    ['X', ['2', 'X'], '2 ×'],
    ['/', ['2', '/'], '2 ÷'],
    ['Enter', ['2', '+', '3', 'Enter'], '5'],
    ['=', ['2', '+', '3', '='], '5'],
    ['Backspace', ['1', '2', 'Backspace'], '1'],
    ['Escape', ['1', '2', 'Escape'], '0'],
    ['Delete', ['1', '2', 'Delete'], '0'],
    ['F9', ['5', 'F9'], '−5'],
  ])('[FR-30] the physical key %s works like its button', (_name, keys, shown) => {
    render(<App />);
    type(...keys);
    expect(main().textContent).toBe(shown);
  });

  it('[FR-31] Enter means = even when a button has focus, and does not press that button', async () => {
    const user = userEvent.setup();
    render(<App />);
    type('2', '+', '3');
    screen.getByRole('button', { name: '7' }).focus();
    await user.keyboard('{Enter}');
    expect(main()).toHaveTextContent(/^5$/);
  });

  it('[FR-31] Space keeps activating the focused button', async () => {
    const user = userEvent.setup();
    render(<App />);
    screen.getByRole('button', { name: '7' }).focus();
    await user.keyboard(' ');
    expect(main()).toHaveTextContent(/^7$/);
  });

  it('[FR-32] a handled key has its browser default prevented', () => {
    render(<App />);
    expect(fireEvent.keyDown(window, { key: '/' })).toBe(false);
  });

  it.each([
    ['ctrlKey', { ctrlKey: true }],
    ['metaKey', { metaKey: true }],
    ['altKey', { altKey: true }],
  ])('[FR-32] a key with %s is not handled and keeps its browser default', (_name, modifiers) => {
    render(<App />);
    expect(fireEvent.keyDown(window, { key: '5', ...modifiers })).toBe(true);
    expect(main()).toHaveTextContent(/^0$/);
  });

  it('[FR-30] an unmapped key keeps its browser default', () => {
    render(<App />);
    expect(fireEvent.keyDown(window, { key: 'a' })).toBe(true);
  });

  it.each(KEYS.map((spec) => [spec.name, spec]))(
    '[NFR-20] the "%s" button has a physical key that produces the same Key',
    (_name, spec) => {
      const physical = [
        '0',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '.',
        '+',
        '-',
        '*',
        '/',
        'Enter',
        'Backspace',
        'Escape',
        'F9',
      ];
      const produced = physical.map((key) =>
        toKey({ key, ctrlKey: false, metaKey: false, altKey: false }),
      );
      expect(produced).toContainEqual(spec.key);
    },
  );

  it('[NFR-20] buttons and keys go through the same path: 12.5 × 2 = gives the same display', async () => {
    const user = userEvent.setup();
    const byButtons = render(<App />);
    for (const name of ['1', '2', 'decimal point', '5', 'times', '2', 'equals']) {
      await user.click(screen.getByRole('button', { name }));
    }
    const buttonsDisplay = [
      main().textContent,
      screen.getByTestId('display-secondary').textContent,
    ];
    byButtons.unmount();

    render(<App />);
    type('1', '2', '.', '5', '*', '2', 'Enter');
    expect([main().textContent, screen.getByTestId('display-secondary').textContent]).toEqual(
      buttonsDisplay,
    );
    expect(buttonsDisplay).toEqual(['25', '12.5 × 2 =']);
  });
});
