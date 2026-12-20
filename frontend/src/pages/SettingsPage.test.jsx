import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import SettingsPage from './SettingsPage';

describe('SettingsPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
  });

  test('sets a theme preference and links to timezone settings in Profile', async () => {
    const user = userEvent.setup();
    render(
      <AuthContext.Provider value={{ logout: vi.fn() }}>
        <ThemeProvider>
          <MemoryRouter initialEntries={['/app/settings']}>
            <SettingsPage />
          </MemoryRouter>
        </ThemeProvider>
      </AuthContext.Provider>
    );

    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(window.localStorage.getItem('strivo-theme')).toBe('dark');
    expect(screen.getByRole('link', { name: 'Manage timezone in Profile' })).toHaveAttribute('href', '/app/profile');
  });

  test('logs out and redirects to login', async () => {
    const user = userEvent.setup();
    const logout = vi.fn().mockResolvedValue(undefined);
    render(
      <AuthContext.Provider value={{ logout }}>
        <ThemeProvider>
          <MemoryRouter initialEntries={['/app/settings']}>
            <Routes>
              <Route path="/app/settings" element={<SettingsPage />} />
              <Route path="/login" element={<h1>Login page</h1>} />
            </Routes>
          </MemoryRouter>
        </ThemeProvider>
      </AuthContext.Provider>
    );

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('heading', { name: 'Login page' })).toBeInTheDocument();
    expect(logout).toHaveBeenCalledOnce();
  });
});
