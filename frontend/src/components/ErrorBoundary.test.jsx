import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import ErrorBoundary from './ErrorBoundary';

function CrashingRoute() {
  throw new Error('test render failure');
}

describe('ErrorBoundary', () => {
  test('replaces a route render crash with a visible reload screen', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const preventWindowError = (event) => event.preventDefault();
    window.addEventListener('error', preventWindowError);

    try {
      render(
        <ErrorBoundary>
          <CrashingRoute />
        </ErrorBoundary>
      );
    } finally {
      window.removeEventListener('error', preventWindowError);
    }

    expect(screen.getByRole('heading', { name: 'This page could not load' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });
});
