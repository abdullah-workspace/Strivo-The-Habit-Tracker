import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';
import Button from './Button';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application route render failed.', error, errorInfo);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
        <section
          role="alert"
          className="flex w-full max-w-lg flex-col items-center rounded-card border border-border bg-surface px-6 py-10 text-center shadow-card"
        >
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle aria-hidden="true" className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-bold">This page could not load</h1>
          <p className="mt-2 text-sm text-text-secondary">
            Something went wrong while displaying this page. Reload Strivo to try again.
          </p>
          <Button className="mt-5" onClick={() => window.location.reload()}>
            Reload
          </Button>
        </section>
      </main>
    );
  }
}
