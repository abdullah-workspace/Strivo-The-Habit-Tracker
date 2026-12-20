import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip
} from 'chart.js';
import { Activity, CalendarCheck2, Flame, Trophy, WandSparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Skeleton from '../components/Skeleton';
import { CHART_PALETTE } from '../constants/chartPalette';
import { useAuth } from '../context/AuthContext';
import { getDashboardAnalytics } from '../services/analyticsService';
import { getApiErrorMessage } from '../utils/apiError';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

function formatDate(dateKey, options = { month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' })
    .format(new Date(`${dateKey}T12:00:00Z`));
}

function DashboardSkeleton() {
  return (
    <div aria-label="Loading dashboard" className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Card key={index} className="space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-8 w-1/3" />
          </Card>
        ))}
      </div>
      <Card className="space-y-4">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-56 w-full" />
      </Card>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail }) {
  return (
    <Card className="flex min-h-32 items-start gap-3 p-4 sm:p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-sand-foreground">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-text-secondary">{label}</p>
        <p className="mt-1 text-2xl font-bold leading-7 text-text-primary">{value}</p>
        {detail && <p className="mt-1 truncate text-xs text-text-secondary">{detail}</p>}
      </div>
    </Card>
  );
}

function WeeklyProgress({ progress }) {
  const days = progress.days || [];
  const chartData = {
    labels: days.map((day) => formatDate(day.date, { weekday: 'short' })),
    datasets: [{
      label: 'Completion',
      data: days.map((day) => day.completionPercentage),
      backgroundColor: CHART_PALETTE.gold,
      hoverBackgroundColor: CHART_PALETTE.amber,
      borderRadius: 4,
      maxBarThickness: 36
    }]
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label(context) {
            const day = days[context.dataIndex];
            return `${day.completedCount} of ${day.scheduledCount} scheduled · ${day.completionPercentage}%`;
          }
        }
      }
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { callback: (value) => `${value}%` },
        grid: { color: CHART_PALETTE.neutral }
      }
    }
  };

  return (
    <Card as="section" aria-labelledby="weekly-progress-title">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="weekly-progress-title" className="font-semibold text-text-primary">Weekly progress</h2>
          <p className="mt-1 text-sm text-text-secondary">
            {progress.completedCount} of {progress.scheduledCount} scheduled · {progress.completionPercentage}% overall
          </p>
        </div>
        <Button as={Link} to="/app/analytics" variant="secondary">View analytics</Button>
      </div>
      {days.length > 0 ? (
        <>
          <div className="h-56" role="img" aria-label="Weekly habit completion chart, in percent">
            <Bar data={chartData} options={chartOptions} />
          </div>
          <p className="sr-only">
            {days.map((day) => `${formatDate(day.date, { weekday: 'long' })}: ${day.completedCount} of ${day.scheduledCount} scheduled, ${day.completionPercentage} percent`).join('. ')}
          </p>
        </>
      ) : (
        <p className="py-12 text-center text-sm text-text-secondary">No weekly progress is available yet.</p>
      )}
    </Card>
  );
}

function ActivityList({ activities }) {
  return (
    <Card as="section" aria-labelledby="recent-activity-title">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="recent-activity-title" className="font-semibold text-text-primary">Recent activity</h2>
        <Button as={Link} to="/app/tracking" variant="ghost" className="px-2">Daily tracking</Button>
      </div>
      {activities.length === 0 ? (
        <p className="py-6 text-center text-sm text-text-secondary">Completed habits will appear here.</p>
      ) : (
        <ul className="divide-y divide-border">
          {activities.map((activity, index) => (
            <li key={`${activity.habitId}-${activity.date}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text-primary">{activity.habitName || 'Habit'}</p>
                <p className="text-xs text-text-secondary">
                  {activity.category ? `${activity.category} · ` : ''}{formatDate(activity.date)}
                </p>
              </div>
              {activity.actualValue != null && (
                <span className="text-sm text-text-secondary">{activity.actualValue}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function UpcomingList({ upcoming }) {
  return (
    <Card as="section" aria-labelledby="upcoming-title">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="upcoming-title" className="font-semibold text-text-primary">Coming up</h2>
        <Button as={Link} to="/app/tracking" variant="ghost" className="px-2">Open tracking</Button>
      </div>
      {upcoming.length === 0 ? (
        <p className="py-6 text-center text-sm text-text-secondary">No upcoming scheduled habits.</p>
      ) : (
        <ul className="divide-y divide-border">
          {upcoming.map((item, index) => (
            <li key={`${item.habitId}-${item.date}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text-primary">{item.name}</p>
                <p className="text-xs text-text-secondary">{item.category}</p>
              </div>
              <span className="text-sm text-text-secondary">{formatDate(item.date)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    getDashboardAnalytics()
      .then((response) => {
        if (active) setDashboard(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'We could not load your dashboard.'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (isLoading) {
    return <div className="mx-auto max-w-content"><DashboardSkeleton /></div>;
  }
  if (error) {
    return (
      <div className="mx-auto max-w-content">
        <ErrorState description={error} onRetry={() => setRefreshKey((key) => key + 1)} />
      </div>
    );
  }
  if (!dashboard) return null;

  const { streakHighlights, weeklyProgress, recentActivity, upcomingScheduledHabits } = dashboard;
  const formattedDate = formatDate(dashboard.date, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="mx-auto max-w-content space-y-6">
      <header>
        <p className="text-sm text-text-secondary">{formattedDate}</p>
        <h1 className="mt-1 text-[30px] font-bold leading-9 tracking-tight text-text-primary">
          Welcome back, {user?.name || 'to Strivo'}.
        </h1>
      </header>

      <section aria-label="Today's and streak highlights" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard icon={WandSparkles} label="Active habits" value={dashboard.activeHabitCount} />
        <MetricCard icon={CalendarCheck2} label="Completed today" value={dashboard.completedToday} />
        <MetricCard icon={Activity} label="Today's progress" value={`${dashboard.todayCompletionPercentage}%`} />
        <MetricCard
          icon={Flame}
          label="Current streak"
          value={streakHighlights.currentStreak}
          detail={streakHighlights.current[0]?.name}
        />
        <MetricCard
          icon={Trophy}
          label="Longest streak"
          value={streakHighlights.longestStreak}
          detail={streakHighlights.longest[0]?.name}
        />
      </section>

      {dashboard.activeHabitCount === 0 && (
        <Card className="p-0">
          <EmptyState
            icon={WandSparkles}
            title="Your progress starts with a habit"
            description="Create your first habit to build a routine and see your real progress here."
            action={<Button as={Link} to="/app/habits">Create your first habit</Button>}
          />
        </Card>
      )}

      <WeeklyProgress progress={weeklyProgress} />
      <div className="grid gap-5 lg:grid-cols-2">
        <ActivityList activities={recentActivity} />
        <UpcomingList upcoming={upcomingScheduledHabits} />
      </div>
    </div>
  );
}
