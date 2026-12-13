import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test } from 'vitest';
import { AuthContext } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

function renderProtectedRoute(authValue, initialEntry = '/private') {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/private" element={<h1>Private dashboard</h1>} />
          </Route>
          <Route path="/login" element={<h1>Sign in page</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ProtectedRoute', () => {
  test('redirects signed-out visitors to login', () => {
    renderProtectedRoute({ user: null, isLoading: false });
    expect(screen.getByRole('heading', { name: 'Sign in page' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Private dashboard' })).not.toBeInTheDocument();
  });

  test('renders protected content for an authenticated user', () => {
    renderProtectedRoute({
      user: { id: 'user-1', name: 'Sam' },
      isLoading: false
    });
    expect(screen.getByRole('heading', { name: 'Private dashboard' })).toBeInTheDocument();
  });
});
