import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext';
import DashboardPage from './DashboardPage';

const analyticsMocks = vi.hoisted(() => ({
  getDashboardAnalytics: vi.fn()
}));

vi.mock('../services/analyticsService', () => analyticsMocks);

const emptyDashboard = {
  date: '2026-12-13',
  activeHabitCount: 0,
  completedToday: 0,
  todayCompletionPercentage: 0,
  streakHighlights: { currentStreak: 0, longestStreak: 0, current: [], longest: [] },
  weeklyProgress: {
    completedCount: 0,
    scheduledCount: 0,
    completionPercentage: 0,
    days: []
  },
  recentActivity: [],
  upcomingScheduledHabits: []
};

function renderDashboard() {
  return render(
    <AuthContext.Provider value={{ user: { name: 'Taylor' } }}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    analyticsMocks.getDashboardAnalytics.mockReset();
  });

  test('shows an invitation to create a first habit for a new user', async () => {
    analyticsMocks.getDashboardAnalytics.mockResolvedValue(emptyDashboard);
    renderDashboard();

    expect(await screen.findByRole('heading', { name: 'Your progress starts with a habit' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create your first habit' })).toHaveAttribute('href', '/app/habits');
    expect(screen.getByRole('heading', { name: 'Welcome back, Taylor.' })).toBeInTheDocument();
  });

  test('renders metrics and recent activity from the dashboard response', async () => {
    analyticsMocks.getDashboardAnalytics.mockResolvedValue({
      ...emptyDashboard,
      activeHabitCount: 2,
      completedToday: 1,
      todayCompletionPercentage: 50,
      streakHighlights: {
        currentStreak: 3,
        longestStreak: 8,
        current: [{ name: 'Read' }],
        longest: [{ name: 'Walk' }]
      },
      recentActivity: [{
        date: '2026-12-12',
        habitId: 'habit-1',
        habitName: 'Read',
        category: 'Learning',
        actualValue: 20,
        notes: ''
      }]
    });
    renderDashboard();

    expect(await screen.findByText('50%')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Recent activity' })).getByText('Read')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
  });
});
