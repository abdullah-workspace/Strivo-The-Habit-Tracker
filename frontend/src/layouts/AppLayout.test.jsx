import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import App from '../App';
import { AuthContext } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import AppLayout from './AppLayout';

const habitServiceMocks = vi.hoisted(() => ({
  getHabits: vi.fn().mockResolvedValue({ habits: [] }),
  createHabit: vi.fn(),
  updateHabit: vi.fn(),
  updateHabitStatus: vi.fn(),
  deleteHabit: vi.fn()
}));

const habitLogServiceMocks = vi.hoisted(() => ({
  getHabitsForDate: vi.fn().mockResolvedValue({ date: '2026-12-13', habits: [] }),
  getCalendarActivity: vi.fn().mockResolvedValue({ month: '2026-12', days: [] }),
  getHabitLogHistory: vi.fn(),
  completeHabit: vi.fn(),
  undoHabitCompletion: vi.fn()
}));

const analyticsServiceMocks = vi.hoisted(() => ({
  getWeeklyAnalytics: vi.fn().mockResolvedValue({
    week: { startDate: '2026-12-07', endDate: '2026-12-13' },
    scheduledCount: 0,
    completedCount: 0,
    completionPercentage: 0,
    days: []
  }),
  getMonthlyAnalytics: vi.fn().mockResolvedValue({
    month: '2026-12',
    scheduledCount: 0,
    completedCount: 0,
    completionPercentage: 0,
    days: []
  }),
  getCategoryAnalytics: vi.fn().mockResolvedValue({ categories: [] }),
  getDashboardAnalytics: vi.fn().mockResolvedValue({
    date: '2026-12-13',
    activeHabitCount: 0,
    completedToday: 0,
    todayCompletionPercentage: 0,
    streakHighlights: { currentStreak: 0, longestStreak: 0, current: [], longest: [] },
    weeklyProgress: { completedCount: 0, scheduledCount: 0, completionPercentage: 0, days: [] },
    recentActivity: [],
    upcomingScheduledHabits: []
  }),
  getHabitAnalytics: vi.fn()
}));
const achievementServiceMocks = vi.hoisted(() => ({
  getMyAchievements: vi.fn().mockResolvedValue({ achievements: [] }),
  getAchievementDefinitions: vi.fn()
}));
const userServiceMocks = vi.hoisted(() => ({
  getCurrentUserProfile: vi.fn().mockResolvedValue({
    user: {
      id: 'user-123',
      name: 'Taylor',
      email: 'taylor@example.com',
      timezone: 'UTC'
    }
  }),
  updateCurrentUserProfile: vi.fn()
}));

vi.mock('../services/habitService', () => habitServiceMocks);
vi.mock('../services/habitLogService', () => habitLogServiceMocks);
vi.mock('../services/analyticsService', () => analyticsServiceMocks);
vi.mock('../services/achievementService', () => achievementServiceMocks);
vi.mock('../services/userService', () => userServiceMocks);

const authenticatedUser = {
  id: 'user-123',
  name: 'Taylor',
  email: 'taylor@example.com'
};

function renderLayout(logout = vi.fn().mockResolvedValue(undefined)) {
  return {
    logout,
    ...render(
      <AuthContext.Provider value={{ user: authenticatedUser, isLoading: false, logout }}>
        <ThemeProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={['/app/dashboard']}>
              <Routes>
                <Route element={<AppLayout />}>
                  <Route path="/app/dashboard" element={<h1>Dashboard outlet content</h1>} />
                </Route>
                <Route path="/login" element={<h1>Login page</h1>} />
              </Routes>
            </MemoryRouter>
          </ToastProvider>
        </ThemeProvider>
      </AuthContext.Provider>
    )
  };
}

describe('AppLayout', () => {
  test('renders authenticated sidebar navigation and nested outlet content', () => {
    renderLayout();

    const sidebar = screen.getByRole('navigation', { name: 'Main navigation' });
    for (const label of [
      'Dashboard',
      'My Habits',
      'Daily Tracking',
      'Analytics',
      'Achievements',
      'Profile',
      'Settings'
    ]) {
      expect(within(sidebar).getByRole('link', { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole('heading', { name: 'Dashboard outlet content' })).toBeInTheDocument();
    expect(screen.getByText('Taylor')).toBeInTheDocument();
  });

  test('shows a visible error when logout fails and clears it on a retry', async () => {
    const user = userEvent.setup();
    const logout = vi.fn()
      .mockRejectedValueOnce({
        response: { data: { error: { message: 'The server could not confirm sign out.' } } }
      })
      .mockRejectedValueOnce({
        response: { data: { error: { message: 'The retry also failed.' } } }
      });
    renderLayout(logout);
    const sidebar = screen.getByRole('complementary');
    const main = screen.getByRole('main');
    const signOutButton = within(sidebar).getByRole('button', { name: 'Sign out' });

    await user.click(signOutButton);
    expect(await within(main).findByRole('alert')).toHaveTextContent(
      'The server could not confirm sign out.'
    );

    await user.click(signOutButton);
    await waitFor(() => {
      expect(within(main).getByRole('alert')).toHaveTextContent('The retry also failed.');
      expect(within(main).queryByText('The server could not confirm sign out.')).not.toBeInTheDocument();
    });
    expect(logout).toHaveBeenCalledTimes(2);
  });
});

describe('authenticated application routes', () => {
  test.each([
    ['/app/dashboard', 'Welcome back, Taylor.'],
    ['/app/habits', 'My Habits'],
    ['/app/tracking', 'Daily Tracking'],
    ['/app/analytics', 'Analytics'],
    ['/app/achievements', 'Achievements'],
    ['/app/profile', 'Profile'],
    ['/app/settings', 'Settings']
  ])('renders %s', async (path, heading) => {
    render(
      <AuthContext.Provider value={{ user: authenticatedUser, isLoading: false, logout: vi.fn() }}>
        <ThemeProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={[path]}>
              <App />
            </MemoryRouter>
          </ToastProvider>
        </ThemeProvider>
      </AuthContext.Provider>
    );

    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
  });
});
