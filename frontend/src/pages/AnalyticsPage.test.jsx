import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext';
import AnalyticsPage from './AnalyticsPage';

const analyticsMocks = vi.hoisted(() => ({
  getWeeklyAnalytics: vi.fn(),
  getMonthlyAnalytics: vi.fn(),
  getCategoryAnalytics: vi.fn(),
  getHabitAnalytics: vi.fn()
}));
const habitMocks = vi.hoisted(() => ({
  getHabits: vi.fn()
}));

vi.mock('../services/analyticsService', () => analyticsMocks);
vi.mock('../services/habitService', () => habitMocks);
vi.mock('react-chartjs-2', () => ({
  Bar: () => <div data-testid="bar-chart" />
}));

const weekly = {
  week: { startDate: '2026-12-07', endDate: '2026-12-13' },
  scheduledCount: 0,
  completedCount: 0,
  completionPercentage: 0,
  days: []
};
const monthly = {
  month: '2026-12',
  scheduledCount: 0,
  completedCount: 0,
  completionPercentage: 0,
  days: []
};

function renderAnalytics() {
  return render(
    <AuthContext.Provider value={{ user: { name: 'Taylor', timezone: 'UTC' } }}>
      <MemoryRouter>
        <AnalyticsPage />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('AnalyticsPage', () => {
  beforeEach(() => {
    analyticsMocks.getWeeklyAnalytics.mockReset().mockResolvedValue(weekly);
    analyticsMocks.getMonthlyAnalytics.mockReset().mockResolvedValue(monthly);
    analyticsMocks.getCategoryAnalytics.mockReset().mockResolvedValue({ categories: [] });
    analyticsMocks.getHabitAnalytics.mockReset();
    habitMocks.getHabits.mockReset().mockResolvedValue({ habits: [] });
  });

  test('shows an honest empty state when the API has no habit analytics', async () => {
    renderAnalytics();

    expect(await screen.findByRole('heading', { name: 'No habit analytics yet' })).toBeInTheDocument();
    expect(screen.getAllByText('No progress is available for this range.')).toHaveLength(2);
    expect(analyticsMocks.getHabitAnalytics).not.toHaveBeenCalled();
  });

  test('shows API-provided ranking, category progress, and selected habit drill-down', async () => {
    const user = userEvent.setup();
    habitMocks.getHabits.mockResolvedValue({
      habits: [{ _id: 'habit-1', name: 'Read', category: 'Learning' }]
    });
    analyticsMocks.getCategoryAnalytics.mockResolvedValue({
      categories: [{
        category: 'Learning',
        habitCount: 1,
        scheduledCount: 10,
        completedCount: 8,
        completionPercentage: 80
      }]
    });
    analyticsMocks.getHabitAnalytics.mockResolvedValue({
      habit: { _id: 'habit-1', name: 'Read', category: 'Learning' },
      scheduledCount: 10,
      completedCount: 8,
      completionPercentage: 80,
      streak: { currentStreak: 3, longestStreak: 6 },
      days: []
    });
    renderAnalytics();

    expect(await screen.findByRole('heading', { name: 'Habit consistency' })).toBeInTheDocument();
    const categories = screen.getByRole('region', { name: 'Category progress' });
    expect(categories).toHaveTextContent('Learning');
    expect(categories).toHaveTextContent('80%');
    const ranking = screen.getByRole('region', { name: 'Habit consistency' });
    await user.click(within(ranking).getByRole('button', { name: /Read/ }));

    expect(screen.getByRole('heading', { name: 'Read progress' })).toBeInTheDocument();
    expect(screen.getByText('Current streak: 3 · Longest: 6')).toBeInTheDocument();
    expect(analyticsMocks.getHabitAnalytics).toHaveBeenCalledWith(
      'habit-1',
      expect.objectContaining({ from: expect.any(String), to: expect.any(String) })
    );
  });
});
