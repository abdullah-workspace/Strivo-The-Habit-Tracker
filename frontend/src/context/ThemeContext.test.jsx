import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import ThemeToggle from '../components/ThemeToggle';
import { ThemeProvider } from './ThemeContext';

describe('ThemeContext', () => {
  let systemThemeListener;

  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    systemThemeListener = null;
  });

  test('uses the system preference on first visit and saves an explicit toggle', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    expect(document.documentElement).toHaveClass('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }));

    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem('strivo-theme')).toBe('light');
  });

  test('uses a saved theme instead of the current system preference', () => {
    window.localStorage.setItem('strivo-theme', 'light');

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    expect(document.documentElement).not.toHaveClass('dark');
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument();
  });

  test('tracks operating system changes when the saved preference is system', () => {
    const mediaQuery = {
      matches: false,
      addEventListener: vi.fn((_event, listener) => {
        systemThemeListener = listener;
      }),
      removeEventListener: vi.fn()
    };
    window.matchMedia = vi.fn().mockReturnValue(mediaQuery);
    window.localStorage.setItem('strivo-theme', 'system');

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem('strivo-theme')).toBe('system');
    act(() => systemThemeListener({ matches: true }));
    expect(document.documentElement).toHaveClass('dark');
  });
});
