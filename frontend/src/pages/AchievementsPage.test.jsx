import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import AchievementsPage from './AchievementsPage';

const achievementMocks = vi.hoisted(() => ({
  getMyAchievements: vi.fn()
}));

vi.mock('../services/achievementService', () => achievementMocks);

const achievements = [
  {
    id: 'achievement-1',
    code: 'FIRST_STEP',
    name: 'First Step',
    description: 'Complete your first habit check-in.',
    icon: 'check-circle',
    status: 'unlocked',
    unlockedAt: '2026-12-01T10:00:00.000Z',
    progress: 100
  },
  {
    id: 'achievement-2',
    code: 'GETTING_STARTED',
    name: 'Getting Started',
    description: 'Complete five total habit check-ins.',
    icon: 'flag',
    status: 'locked',
    unlockedAt: null,
    progress: 60
  }
];

describe('AchievementsPage', () => {
  beforeEach(() => {
    achievementMocks.getMyAchievements.mockReset();
  });

  test('shows API progress and filters locked and unlocked achievements', async () => {
    const user = userEvent.setup();
    achievementMocks.getMyAchievements.mockResolvedValue({ achievements });
    render(
      <MemoryRouter>
        <AchievementsPage />
      </MemoryRouter>
    );

    const unlockedSummary = await screen.findByText('unlocked', { exact: true });
    expect(unlockedSummary.parentElement).toHaveTextContent(/1\s+unlocked/);
    expect(screen.getByText(/2\s+total achievements/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Getting Started progress' }))
      .toHaveAttribute('aria-valuenow', '60');

    await user.click(screen.getByRole('button', { name: 'Unlocked' }));
    expect(screen.getByRole('heading', { name: 'First Step' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Getting Started' })).not.toBeInTheDocument();
    expect(screen.getByText(/Unlocked /)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Locked' }));
    expect(screen.getByRole('heading', { name: 'Getting Started' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'First Step' })).not.toBeInTheDocument();
  });

  test('shows an honest empty state when definitions are unavailable', async () => {
    achievementMocks.getMyAchievements.mockResolvedValue({ achievements: [] });
    render(
      <MemoryRouter>
        <AchievementsPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'No achievements available' })).toBeInTheDocument();
    expect(screen.getByText('0 total achievements')).toBeInTheDocument();
  });
});
