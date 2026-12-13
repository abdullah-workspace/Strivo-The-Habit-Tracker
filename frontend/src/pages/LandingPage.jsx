import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarCheck2,
  Check,
  Circle,
  Flame
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Brand from '../components/Brand';
import ProgressBar from '../components/ProgressBar';
import ThemeToggle from '../components/ThemeToggle';

const features = [
  {
    icon: CalendarCheck2,
    title: 'Schedule-aware habits',
    description: 'Set daily, weekly, or selected-day routines that fit your life.'
  },
  {
    icon: Flame,
    title: 'Streaks that make sense',
    description: 'Keep a streak through the days you never planned to practice.'
  },
  {
    icon: BarChart3,
    title: 'Progress analytics',
    description: 'See consistency across your weeks, months, and categories.'
  },
  {
    icon: Award,
    title: 'Achievements',
    description: 'Celebrate milestones earned through your real habit activity.'
  }
];

const sampleHabits = [
  { label: 'Read for 20 minutes', completed: true },
  { label: 'Take an afternoon walk', completed: true },
  { label: 'Plan tomorrow', completed: false }
];

const steps = [
  {
    number: '01',
    title: 'Create a habit',
    description: 'Choose a small action and a schedule that feels realistic.'
  },
  {
    number: '02',
    title: 'Check in daily',
    description: 'Mark scheduled habits complete as you make time for them.'
  },
  {
    number: '03',
    title: 'Watch your progress grow',
    description: 'Reflect on your streaks, consistency, and earned milestones.'
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-content items-center justify-between gap-3 px-4 sm:min-h-20 sm:px-8">
          <Brand />
          <nav aria-label="Page navigation" className="hidden items-center gap-6 md:flex">
            <a className="text-sm font-medium text-text-secondary hover:text-text-primary" href="#features">
              Features
            </a>
            <a className="text-sm font-medium text-text-secondary hover:text-text-primary" href="#how-it-works">
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle compact />
            <Button
              as={Link}
              to="/login"
              variant="ghost"
              className="min-h-11 px-2 text-xs sm:px-3 sm:text-sm"
            >
              Log in
            </Button>
            <Button as={Link} to="/register" className="min-h-11 px-3 text-xs sm:px-4 sm:text-sm">
              Get started
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-content items-center gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-focus">
              A steadier way forward
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl sm:leading-[1.12]">
              Build Better. <span className="block">Become Better.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              Strivo helps you build meaningful habits with thoughtful schedules and a clear view of your progress.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button as={Link} to="/register" className="w-full px-5 sm:w-auto">
                Get started
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Button>
              <Button as={Link} to="/login" variant="secondary" className="w-full px-5 sm:w-auto">
                Log in
              </Button>
            </div>
          </div>

          <Card as="section" aria-labelledby="preview-title" className="mx-auto w-full max-w-xl p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-focus">
              Illustration · sample content
            </p>
            <h2 id="preview-title" className="mt-2 text-lg font-bold text-text-primary">
              A little progress, made visible
            </h2>

            <div className="mt-5 rounded-card border border-border bg-sand p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-sand-foreground">Current streak</p>
                  <p className="mt-1 text-3xl font-bold leading-9 text-sand-foreground">
                    7 <span className="text-base font-semibold">days</span>
                  </p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Flame aria-hidden="true" className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3">
                <Badge variant="neutral">A sample streak</Badge>
              </div>
            </div>

            <div className="mt-5">
              <ProgressBar
                ariaLabel="Illustration weekly progress"
                label={(
                  <>
                    <span className="font-semibold text-text-primary">This week</span>
                    <span>4 of 7 check-ins</span>
                  </>
                )}
                value={4}
                max={7}
              />
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <h3 className="text-sm font-semibold text-text-primary">Habit checklist</h3>
              <ul aria-label="Illustration sample habit checklist" className="mt-2 space-y-1">
                {sampleHabits.map(({ label, completed }) => {
                  const Icon = completed ? Check : Circle;
                  return (
                    <li key={label} className="flex min-h-10 items-center gap-3 text-sm text-text-primary">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full ${completed ? 'bg-accent text-accent-foreground' : 'border border-border text-text-secondary'}`}>
                        <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                      </span>
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Card>
        </section>

        <section id="features" aria-labelledby="features-title" className="border-y border-border bg-sand/40">
          <div className="mx-auto max-w-content px-4 py-14 sm:px-8 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-focus">Made for consistency</p>
              <h2 id="features-title" className="mt-3 text-2xl font-bold leading-8 text-text-primary sm:text-3xl">
                The right structure, without the pressure.
              </h2>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, description }) => (
                <Card key={title} className="p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-control bg-sand text-sand-foreground">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-text-primary">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="steps-title" className="mx-auto max-w-content px-4 py-14 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-focus">A simple rhythm</p>
            <h2 id="steps-title" className="mt-3 text-2xl font-bold leading-8 text-text-primary sm:text-3xl">
              How it works
            </h2>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map(({ number, title, description }) => (
              <li key={number}>
                <Card className="h-full p-5 sm:p-6">
                  <p className="text-sm font-bold tracking-[0.12em] text-focus">{number}</p>
                  <h3 className="mt-4 text-lg font-semibold text-text-primary">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-accent bg-primary text-primary-foreground">
          <div className="mx-auto flex max-w-content flex-col items-start justify-between gap-6 px-4 py-12 sm:px-8 sm:py-16 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold leading-8 sm:text-3xl">Start with one small step.</h2>
              <p className="mt-2 max-w-xl text-sm leading-6">
                Create a habit, find your rhythm, and build from there.
              </p>
            </div>
            <Button as={Link} to="/register" className="w-full px-5 sm:w-auto">
              Get started
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-content flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-8">
          <Brand linked={false} />
          <p className="text-sm text-text-secondary">Build Better. Become Better.</p>
          <Link className="min-h-11 inline-flex items-center text-sm font-semibold text-focus hover:underline" to="/login">
            Log in
          </Link>
        </div>
      </footer>
    </div>
  );
}
