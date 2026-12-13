import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext';
import LoginPage from './LoginPage';

function renderLogin(login = vi.fn().mockResolvedValue({ id: 'user-1' })) {
  return {
    login,
    ...render(
      <AuthContext.Provider value={{ login, isLoading: false, sessionError: '', register: vi.fn(), logout: vi.fn() }}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/app/dashboard" element={<h1>Dashboard</h1>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    )
  };
}

describe('LoginPage', () => {
  test('validates required fields inline without sending the form', async () => {
    const user = userEvent.setup();
    const { login } = renderLogin();

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  test('submits credentials, preserves password and navigates to dashboard', async () => {
    const user = userEvent.setup();
    const { login } = renderLogin();

    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'person@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-pass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'person@example.com',
        password: 'secret-pass'
      });
    });
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  test('shows an API error and keeps the entered values after a failed sign in', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockRejectedValue({
      response: { data: { error: { message: 'Email or password is incorrect.' } } }
    });
    renderLogin(login);

    const email = screen.getByRole('textbox', { name: 'Email' });
    const password = screen.getByLabelText('Password');
    await user.type(email, 'person@example.com');
    await user.type(password, 'wrong-pass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
    expect(email).toHaveValue('person@example.com');
    expect(password).toHaveValue('wrong-pass');
  });
});
