import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Input from '../components/Input';
import ProgressBar from '../components/ProgressBar';
import Skeleton from '../components/Skeleton';
import { useToast } from '../context/ToastContext';
import {
  completeHabit,
  getCalendarActivity,
  getHabitsForDate,
  undoHabitCompletion
} from '../services/habitLogService';
import { getWeeklyAnalytics } from '../services/analyticsService';
import { getApiErrorMessage } from '../utils/apiError';
import {
  addCalendarDays,
  getLocalDateString,
  getMonthLabel,
  getMonthRange,
  getPreviousDate,
  getNextDate,
  SHORT_WEEKDAY_NAMES
} from '../utils/dateUtils';

function TrackingSkeleton() {
  return (
    <div aria-label="Loading daily tracking" className="space-y-4">
      <Card className="space-y-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-10 w-full" />
      </Card>
      {[0, 1, 2].map((item) => (
        <Card key={item} className="flex items-center justify-between gap-4">
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <Skeleton className="h-11 w-28" />
        </Card>
      ))}
    </div>
  );
}

function Calendar({ month, days, selectedDate, onSelectDate, onChangeMonth }) {
  const monthRange = getMonthRange(month);
  const countsByDate = useMemo(
    () => new Map(days.map((day) => [day.date, day.completedCount])),
    [days]
  );
  const blankCells = Array.from({ length: monthRange.startWeekday }, (_, index) => `empty-${index}`);

  return (
    <Card as="section" aria-labelledby="calendar-title" className="p-4 sm:p-5">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 id="calendar-title" className="text-base font-semibold text-text-primary">
          {getMonthLabel(month)} activity
        </h2>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            className="min-h-11 min-w-11 px-2"
            aria-label="Previous month"
            onClick={() => onChangeMonth(-1)}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            className="min-h-11 min-w-11 px-2"
            aria-label="Next month"
            onClick={() => onChangeMonth(1)}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </Button>
        </div>
      </header>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-text-secondary">
        {SHORT_WEEKDAY_NAMES.map((day) => <span key={day} className="py-2">{day}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {blankCells.map((cell) => <span key={cell} aria-hidden="true" className="min-h-11" />)}
        {days.map(({ date, completedCount }) => {
          const isSelected = selectedDate === date;
          return (
            <Button
              key={date}
              variant="secondary"
              aria-label={`${date}: ${completedCount} completed habits`}
              aria-pressed={isSelected}
              className={`min-h-11 min-w-0 flex-col gap-0 px-1 py-1 text-xs ${isSelected ? 'border-focus ring-1 ring-focus' : ''}`}
              onClick={() => onSelectDate(date)}
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-full ${completedCount > 0 ? 'bg-accent text-accent-foreground' : 'text-text-primary'}`}>
                {Number(date.slice(-2))}
              </span>
              <span className="min-h-3 text-[9px] leading-3 text-text-secondary">
                {completedCount > 0 ? completedCount : ''}
              </span>
            </Button>
          );
        })}
      </div>
    </Card>
  );
}

export default function TrackingPage() {
  const today = getLocalDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [entries, setEntries] = useState([]);
  const [calendarDays, setCalendarDays] = useState([]);
  const [dayProgress, setDayProgress] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [updatingHabitId, setUpdatingHabitId] = useState('');
  const [details, setDetails] = useState({});
  const { showToast } = useToast();
  const selectedMonth = selectedDate.slice(0, 7);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');

    Promise.all([
      getHabitsForDate(selectedDate),
      getWeeklyAnalytics(selectedDate),
      getCalendarActivity(selectedMonth)
    ])
      .then(([dateResponse, weeklyResponse, calendarResponse]) => {
        if (!active) return;
        setEntries(dateResponse.habits);
        setDayProgress(weeklyResponse.days.find((day) => day.date === selectedDate) || null);
        setCalendarDays(calendarResponse.days);
      })
      .catch((error) => {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'We could not load tracking for this date.'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey, selectedDate, selectedMonth]);

  function changeMonth(offset) {
    const currentRange = getMonthRange(selectedMonth);
    const edgeDate = offset < 0 ? currentRange.startDate : currentRange.endDate;
    const nextMonth = addCalendarDays(edgeDate, offset).slice(0, 7);
    const newMonthRange = getMonthRange(nextMonth);
    setSelectedDate(newMonthRange.startDate);
  }

  function updateDetail(habitId, field, value) {
    setDetails((current) => ({
      ...current,
      [habitId]: { ...current[habitId], [field]: value }
    }));
  }

  async function refreshDayProgress() {
    try {
      const response = await getWeeklyAnalytics(selectedDate);
      setDayProgress(response.days.find((day) => day.date === selectedDate) || null);
    } catch (error) {
      showToast(
        `The completion was saved, but the day summary could not be refreshed: ${getApiErrorMessage(error)}`,
        'error'
      );
    }
  }

  async function toggleCompletion(entry) {
    const habitId = entry.habit._id;
    setUpdatingHabitId(habitId);
    try {
      const result = entry.completed
        ? await undoHabitCompletion(habitId, selectedDate)
        : await completeHabit(habitId, selectedDate, {
          ...(details[habitId]?.actualValue?.trim()
            ? { actualValue: Number(details[habitId].actualValue) }
            : {}),
          ...(details[habitId]?.notes?.trim()
            ? { notes: details[habitId].notes.trim() }
            : {})
        });

      setEntries((current) => current.map((item) => (
        item.habit._id === habitId
          ? {
            ...item,
            completed: !entry.completed,
            log: entry.completed ? null : result.log,
            streak: result.streak
          }
          : item
      )));
      showToast(entry.completed ? 'Completion undone.' : 'Habit completed.', 'success');
      (result.newlyUnlockedAchievements || []).forEach((achievement) => {
        showToast(`Achievement unlocked: ${achievement.name}`, 'success');
      });
      await refreshDayProgress();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'We could not update this completion.'), 'error');
    } finally {
      setUpdatingHabitId('');
    }
  }

  const dateInput = (
    <Input
      label="Tracking date"
      type="date"
      value={selectedDate}
      onChange={(event) => setSelectedDate(event.target.value)}
      max="9999-12-31"
    />
  );

  return (
    <div className="mx-auto max-w-content">
      <header className="mb-6">
        <p className="text-sm text-text-secondary">Check in with the habits scheduled for your day.</p>
        <h1 className="mt-1 text-[30px] font-bold leading-9 tracking-tight text-text-primary">Daily Tracking</h1>
      </header>

      {isLoading ? (
        <TrackingSkeleton />
      ) : loadError ? (
        <ErrorState
          description={loadError}
          onRetry={() => setRefreshKey((current) => current + 1)}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
          <div className="space-y-5">
            <Card as="section" aria-label="Choose tracking date" className="p-4 sm:p-5">
              <div className="grid items-end gap-3 sm:grid-cols-[auto_auto_minmax(11rem,1fr)_auto]">
                <Button
                  variant="secondary"
                  className="min-w-11 px-2"
                  aria-label="Previous day"
                  onClick={() => setSelectedDate(getPreviousDate(selectedDate))}
                >
                  <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                </Button>
                <Button
                  variant="secondary"
                  className="min-w-11 px-2"
                  aria-label="Next day"
                  onClick={() => setSelectedDate(getNextDate(selectedDate))}
                >
                  <ChevronRight aria-hidden="true" className="h-5 w-5" />
                </Button>
                {dateInput}
                <Button variant="secondary" onClick={() => setSelectedDate(today)}>Today</Button>
              </div>
            </Card>

            {dayProgress && (
              <Card as="section" aria-label="Day progress summary" className="p-4 sm:p-5">
                <div aria-live="polite" aria-atomic="true">
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <h2 className="font-semibold text-text-primary">Day progress</h2>
                    <p className="text-sm font-semibold text-text-primary">
                      {dayProgress.completedCount} of {dayProgress.scheduledCount} scheduled
                    </p>
                  </div>
                  <ProgressBar
                    ariaLabel="Day completion percentage"
                    value={dayProgress.completionPercentage}
                    max={100}
                    label={<span>{dayProgress.completionPercentage}% complete</span>}
                  />
                </div>
              </Card>
            )}

            {entries.length === 0 ? (
              <Card>
                <EmptyState
                  title="No habits scheduled"
                  description="There are no active habits scheduled for this date."
                  action={<Button as={Link} to="/app/habits" variant="secondary">Manage habits</Button>}
                />
              </Card>
            ) : (
              <ul aria-label="Scheduled habits" className="space-y-4">
                {entries.map((entry) => {
                  const habitId = entry.habit._id;
                  return (
                    <li key={habitId}>
                      <Card as="article" className="space-y-4">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div>
                            <h2 className="text-lg font-semibold text-text-primary">{entry.habit.name}</h2>
                            <p className="mt-1 text-sm text-text-secondary">{entry.habit.category}</p>
                            {entry.completed && <Badge variant="active">Completed</Badge>}
                            {entry.streak && (
                              <p className="mt-2 text-sm text-text-secondary">
                                Current streak: {entry.streak.currentStreak} · Longest: {entry.streak.longestStreak}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="secondary"
                            aria-pressed={entry.completed}
                            aria-label={entry.completed ? `Undo completion of ${entry.habit.name}` : `Mark ${entry.habit.name} complete`}
                            loading={updatingHabitId === habitId}
                            disabled={Boolean(updatingHabitId && updatingHabitId !== habitId)}
                            onClick={() => toggleCompletion(entry)}
                          >
                            <span className={`flex h-6 w-6 items-center justify-center rounded-full ${entry.completed ? 'bg-accent text-accent-foreground' : 'bg-sand text-sand-foreground'}`}>
                              {entry.completed
                                ? <Check aria-hidden="true" className="h-4 w-4" />
                                : <Circle aria-hidden="true" className="h-4 w-4" />}
                            </span>
                            {entry.completed ? 'Undo' : 'Mark complete'}
                          </Button>
                        </div>
                        <details className="border-t border-border pt-3">
                          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-focus">
                            Optional completion details
                          </summary>
                          <div className="grid gap-4 pt-2 sm:grid-cols-2">
                            <Input
                              label="Actual value"
                              type="number"
                              min="0"
                              step="any"
                              value={details[habitId]?.actualValue || ''}
                              onChange={(event) => updateDetail(habitId, 'actualValue', event.target.value)}
                            />
                            <div className="space-y-1.5">
                              <label htmlFor={`notes-${habitId}`} className="block text-[13px] font-semibold text-text-primary">
                                Notes
                              </label>
                              <textarea
                                id={`notes-${habitId}`}
                                maxLength={500}
                                value={details[habitId]?.notes || ''}
                                onChange={(event) => updateDetail(habitId, 'notes', event.target.value)}
                                className="min-h-11 w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-text-primary focus:border-focus"
                              />
                            </div>
                          </div>
                        </details>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <Calendar
            month={selectedMonth}
            days={calendarDays}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onChangeMonth={changeMonth}
          />
        </div>
      )}
    </div>
  );
}
