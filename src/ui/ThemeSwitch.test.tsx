import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { axeViolations } from '../../tests/support/axe.ts';
import { App } from './App.tsx';
import { THEME_STORAGE_KEY } from './theme.ts';

const root = document.documentElement;

afterEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
});

describe('ThemeSwitch', () => {
  it('[NFR-27] is a radio group "Theme" with Light, System, Dark in order, System checked', () => {
    render(<App />);
    const group = screen.getByRole('group', { name: 'Theme' });
    const radios = within(group).getAllByRole('radio');
    expect(radios.map((radio) => radio.closest('label')?.textContent)).toEqual([
      'Light',
      'System',
      'Dark',
    ]);
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();
    expect(root.hasAttribute('data-theme')).toBe(false);
  });

  it('[NFR-27][NFR-11] choosing Dark applies and stores it; System removes both', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    await user.click(screen.getByRole('radio', { name: 'System' }));
    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('[NFR-27] a stored choice is checked on the next start', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    render(<App />);
    expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();
    expect(root.dataset.theme).toBe('light');
  });

  it('[NFR-27] switching the theme does not change the calculator state', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    await user.keyboard('3');
    expect(screen.getByTestId('display-main')).toHaveTextContent('123');
  });

  it('[NFR-27] blocked storage, where reading localStorage itself throws, still renders with System (review R1)', async () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get: () => {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
    try {
      const user = userEvent.setup();
      render(<App />);
      expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();
      await user.click(screen.getByRole('radio', { name: 'Dark' }));
      expect(root.dataset.theme).toBe('dark');
    } finally {
      if (original !== undefined) Object.defineProperty(window, 'localStorage', original);
    }
  });

  it('[NFR-8] axe finds no violations with the switch', async () => {
    const { container } = render(<App />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
