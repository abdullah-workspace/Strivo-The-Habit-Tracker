import { useEffect, useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip
} from 'chart.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Input from '../components/Input';
import ProgressBar from '../components/ProgressBar';
import Select from '../components/Select';
import Skeleton from '../components/Skeleton';
import { CHART_PALETTE } from '../constants/chartPalette';
import { useAuth } from '../context/AuthContext';
import {
  getCategoryAnalytics,
  getHabitAnalytics,
  getMonthlyAnalytics,
  getWeeklyAnalytics
} from '../services/analyticsService';
import { getHabits } from '../services/habitService';
import { getApiErrorMessage } from '../utils/apiError';
import {
  addCalendarDays,
  getDateInTimezone,
  getMonthLabel,
  getMonthRange
} from '../utils/dateUtils';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

function formatDate(dateKey, options = { month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' })
    .format(new Date(`${dateKey}T12:00:00Z`));
}

function AnalyticsSkeleton() {
  return (
    <div aria-label="Loading analytics" className="space-y-5">
      {[0, 1, 2].map((item) => (
        <Card key={item} className="space-y-4">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-48 w-full" />
        </Card>
      ))}
    </div>
  );
}

function makeChartData(days, formatLabel) {
  return {
    labels: days.map((day) => formatLabel(day.date)),
    datasets: [{
      label: 'Completion',
      data: days.map((day) => day.completionPercentage),
      backgroundColor: CHART_PALETTE.gold,
      hoverBackgroundColor: CHART_PALETTE.amber,
      borderRadius: 4,
      maxBarThickness: 36
    }]
  };
}

function makeChartOptions(days, dense = false) {
  return {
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
      x: {
        grid: { display: false },
        ticks: dense ? { autoSkip: true, maxTicksLimit: 8 } : undefined
      },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { callback: (value) => `${value}%` },
        grid: { color: CHART_PALETTE.neutral }
      }
    }
  };
}

function ProgressChart({ title, summary, days, label, dense = false }) {
  const data = useMemo(() => makeChartData(days, label), [days, label]);
  const options = useMemo(() => makeChartOptions(days, dense), [days, dense]);

  return (
    <Card as="section" aria-labelledby={`${title.toLowerCase().replaceAll(' ', '-')}-title`}>
      <header className="mb-4">
        <h2 id={`${title.toLowerCase().replaceAll(' ', '-')}-title`} className="font-semibold text-text-primary">
          {title}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">{summary}</p>
      </header>
      {days.length > 0 ? (
        <>
          <div className="h-56" role="img" aria-label={`${title} completion chart, in percent`}>
            <Bar data={data} options={options} />
          </div>
          <p className="sr-only">
            {days.map((day) => `${formatDate(day.date, { weekday: 'long', month: 'long', day: 'numeric' })}: ${day.completedCount} of ${day.scheduledCount} scheduled, ${day.completionPercentage} percent`).join('. ')}
          </p>
        </>
      ) : (
        <p className="py-12 text-center text-sm text-text-secondary">No progress is available for this range.</p>
      )}
    </Card>
  );
}

function CategoryProgress({ categories }) {
  const activeCategories = categories.filter((category) => category.habitCount > 0);

  return (
    <Card as="section" aria-labelledby="category-progress-title">
      <h2 id="category-progress-title" className="font-semibold text-text-primary">Category progress</h2>
      {activeCategories.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No category progress for this range.</p>
      ) : (
        <ul className="mt-4 space-y-5">
          {activeCategories.map((category) => (
            <li key={category.category}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-text-primary">
                  {category.category} <span className="font-normal text-text-secondary">({category.habitCount})</span>
                </span>
                <span className="text-text-secondary">
                  {category.completedCount} / {category.scheduledCount} · {category.completionPercentage}%
                </span>
              </div>
              <ProgressBar
                value={category.completionPercentage}
                ariaLabel={`${category.category} completion percentage`}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ConsistencyRanking({ ranking, selectedHabitId, onSelectHabit }) {
  return (
    <Card as="section" aria-labelledby="consistency-ranking-title">
      <h2 id="consistency-ranking-title" className="font-semibold text-text-primary">Habit consistency</h2>
      {ranking.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No active habits to rank for this range.</p>
      ) : (
        <ol className="mt-3 divide-y divide-border">
          {ranking.map((item, index) => (
            <li key={item.habit._id}>
              <button
                type="button"
                aria-pressed={selectedHabitId === item.habit._id}
                onClick={() => onSelectHabit(item.habit._id)}
                className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
              >
                <span className="min-w-0">
                  <span className="mr-2 text-sm text-text-secondary">{index + 1}.</span>
                  <span className="font-medium text-text-primary">{item.habit.name}</span>
                  <span className="block pl-5 text-xs text-text-secondary">{item.habit.category}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-text-primary">
                  {item.completionPercentage}%
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

function HabitDrilldown({ analytics }) {
  const days = analytics.days || [];
  const data = useMemo(() => makeChartData(days, (date) => formatDate(date)), [days]);
  const options = useMemo(() => makeChartOptions(days, true), [days]);

  return (
    <Card as="section" aria-labelledby="habit-detail-title">
      <h2 id="habit-detail-title" className="font-semibold text-text-primary">{analytics.habit.name} progress</h2>
      <p className="mt-1 text-sm text-text-secondary">
        {analytics.completedCount} of {analytics.scheduledCount} scheduled · {analytics.completionPercentage}% for this month
      </p>
      <p className="mt-2 text-sm text-text-secondary">
        Current streak: {analytics.streak.currentStreak} · Longest: {analytics.streak.longestStreak}
      </p>
      {days.length > 0 && (
        <div className="mt-4 h-48" role="img" aria-label={`${analytics.habit.name} daily completion chart, in percent`}>
          <Bar data={data} options={options} />
        </div>
      )}
    </Card>
  );
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const initialDate = useMemo(() => getDateInTimezone(user?.timezone), [user?.timezone]);
  const [weekDate, setWeekDate] = useState(initialDate);
  const [month, setMonth] = useState(initialDate.slice(0, 7));
  const [analytics, setAnalytics] = useState(null);
  const [selectedHabitId, setSelectedHabitId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const monthRange = getMonthRange(month);

  useEffect(() => {
    setWeekDate(initialDate);
    setMonth(initialDate.slice(0, 7));
  }, [initialDate]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');

    async function loadAnalytics() {
      try {
        const [weekly, monthly, categoryResponse, habitResponse] = await Promise.all([
          getWeeklyAnalytics(weekDate),
          getMonthlyAnalytics(month),
          getCategoryAnalytics({ from: monthRange.startDate, to: monthRange.endDate }),
          getHabits({ status: 'active' })
        ]);
        const habitProgress = await Promise.all(
          habitResponse.habits.map((habit) => getHabitAnalytics(habit._id, {
            from: monthRange.startDate,
            to: monthRange.endDate
          }))
        );
        if (!active) return;
        setAnalytics({
          weekly,
          monthly,
          categories: categoryResponse.categories,
          habitProgress
        });
        setSelectedHabitId((current) => (
          habitProgress.some((item) => item.habit._id === current) ? current : ''
        ));
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'We could not load your analytics.'));
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadAnalytics();
    return () => {
      active = false;
    };
  }, [weekDate, month, monthRange.startDate, monthRange.endDate, refreshKey]);

  const ranking = useMemo(
    () => [...(analytics?.habitProgress || [])].sort(
      (left, right) => right.completionPercentage - left.completionPercentage
        || left.habit.name.localeCompare(right.habit.name)
    ),
    [analytics]
  );
  const selectedHabit = analytics?.habitProgress.find((item) => item.habit._id === selectedHabitId);

  if (isLoading) {
    return <div className="mx-auto max-w-content"><AnalyticsSkeleton /></div>;
  }
  if (error) {
    return (
      <div className="mx-auto max-w-content">
        <ErrorState description={error} onRetry={() => setRefreshKey((key) => key + 1)} />
      </div>
    );
  }
  if (!analytics) return null;

  const weeklySummary = `${analytics.weekly.completedCount} of ${analytics.weekly.scheduledCount} scheduled · ${analytics.weekly.completionPercentage}% for ${formatDate(analytics.weekly.week.startDate)}–${formatDate(analytics.weekly.week.endDate)}`;
  const monthlySummary = `${analytics.monthly.completedCount} of ${analytics.monthly.scheduledCount} scheduled · ${analytics.monthly.completionPercentage}% in ${getMonthLabel(month)}`;

  return (
    <div className="mx-auto max-w-content space-y-6">
      <header>
        <h1 className="text-[30px] font-bold leading-9 tracking-tight text-text-primary">Analytics</h1>
        <p className="mt-2 text-sm text-text-secondary">A grounded view of your habit progress over time.</p>
      </header>

      <section aria-label="Choose analytics ranges" className="grid gap-4 md:grid-cols-2">
        <Card className="flex items-end gap-3 p-4">
          <Button
            variant="secondary"
            className="min-w-11 px-2"
            aria-label="Previous week"
            onClick={() => setWeekDate((date) => addCalendarDays(date, -7))}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </Button>
          <Input
            label="Week containing"
            type="date"
            value={weekDate}
            onChange={(event) => setWeekDate(event.target.value)}
          />
          <Button
            variant="secondary"
            className="min-w-11 px-2"
            aria-label="Next week"
            onClick={() => setWeekDate((date) => addCalendarDays(date, 7))}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </Button>
        </Card>
        <Card className="flex items-end gap-3 p-4">
          <Button
            variant="secondary"
            className="min-w-11 px-2"
            aria-label="Previous month"
            onClick={() => setMonth(addCalendarDays(monthRange.startDate, -1).slice(0, 7))}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </Button>
          <Input
            label="Month"
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          />
          <Button
            variant="secondary"
            className="min-w-11 px-2"
            aria-label="Next month"
            onClick={() => setMonth(addCalendarDays(monthRange.endDate, 1).slice(0, 7))}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </Button>
        </Card>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <ProgressChart
          title="Weekly completion"
          summary={weeklySummary}
          days={analytics.weekly.days}
          label={(date) => formatDate(date, { weekday: 'short' })}
        />
        <ProgressChart
          title="Monthly progress"
          summary={monthlySummary}
          days={analytics.monthly.days}
          label={(date) => formatDate(date, { day: 'numeric' })}
          dense
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ConsistencyRanking
          ranking={ranking}
          selectedHabitId={selectedHabitId}
          onSelectHabit={setSelectedHabitId}
        />
        <CategoryProgress categories={analytics.categories} />
      </div>

      {ranking.length > 0 && (
        <Card className="space-y-4">
          <Select
            label="Habit drill-down"
            value={selectedHabitId}
            onChange={(event) => setSelectedHabitId(event.target.value)}
          >
            <option value="">Choose a habit to see its detailed progress</option>
            {ranking.map(({ habit }) => (
              <option key={habit._id} value={habit._id}>{habit.name}</option>
            ))}
          </Select>
          {selectedHabit && <HabitDrilldown analytics={selectedHabit} />}
        </Card>
      )}
      {ranking.length === 0 && (
        <Card className="p-0">
          <EmptyState
            title="No habit analytics yet"
            description="Create an active habit to see its progress and consistency here."
          />
        </Card>
      )}
    </div>
  );
}
