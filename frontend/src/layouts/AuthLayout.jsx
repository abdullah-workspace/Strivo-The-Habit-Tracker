import { ArrowUpRight } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import Brand from '../components/Brand';
import ThemeToggle from '../components/ThemeToggle';

export default function AuthLayout() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-content lg:grid-cols-[minmax(0,1.05fr)_minmax(400px,0.95fr)]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex xl:p-14">
          <Brand light />
          <div className="relative z-10 max-w-xl pb-16">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground">A little, often</p>
            <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
              Build Better.
              <span className="mt-1 block text-accent">Become Better.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-primary-foreground">
              Make room for steady progress with a thoughtful place to track the habits that matter to you.
            </p>
            <div className="mt-10 flex items-center gap-3 text-sm text-primary-foreground">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/10 text-accent">
                <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
              </span>
              One consistent step at a time
            </div>
          </div>
          <p className="text-xs text-primary-foreground">Small steps. Meaningful change.</p>
        </section>
        <section className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-12 xl:px-20">
          <header className="flex items-center justify-between lg:justify-end">
            <div className="lg:hidden"><Brand /></div>
            <ThemeToggle compact />
          </header>
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            <Outlet />
          </div>
          <footer className="py-4 text-center text-xs text-text-secondary">
            Build Better. Become Better.
          </footer>
        </section>
      </div>
    </main>
  );
}
