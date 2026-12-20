import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext';
import ProfilePage from './ProfilePage';

const userServiceMocks = vi.hoisted(() => ({
  getCurrentUserProfile: vi.fn(),
  updateCurrentUserProfile: vi.fn()
}));

vi.mock('../services/userService', () => userServiceMocks);

const profile = {
  id: 'user-123',
  name: 'Taylor',
  email: 'taylor@example.com',
  timezone: 'UTC'
};

function renderProfile(refreshUser = vi.fn().mockResolvedValue(profile)) {
  return render(
    <AuthContext.Provider value={{ user: profile, refreshUser }}>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ProfilePage', () => {
  beforeEach(() => {
    userServiceMocks.getCurrentUserProfile.mockReset().mockResolvedValue({ user: profile });
    userServiceMocks.updateCurrentUserProfile.mockReset();
  });

  test('loads and saves profile fields, then refreshes the auth context', async () => {
    const user = userEvent.setup();
    const updatedProfile = { ...profile, name: 'Taylor Reader', timezone: 'Asia/Karachi' };
    const refreshUser = vi.fn().mockResolvedValue(updatedProfile);
    userServiceMocks.updateCurrentUserProfile.mockResolvedValue({ user: updatedProfile });
    renderProfile(refreshUser);

    const name = await screen.findByRole('textbox', { name: 'Name' });
    await user.clear(name);
    await user.type(name, 'Taylor Reader');
    await user.selectOptions(screen.getByLabelText('Timezone'), 'Asia/Karachi');
    await user.click(screen.getByRole('button', { name: 'Save profile' }));

    await waitFor(() => {
      expect(userServiceMocks.updateCurrentUserProfile).toHaveBeenCalledWith({
        name: 'Taylor Reader',
        timezone: 'Asia/Karachi'
      });
    });
    expect(refreshUser).toHaveBeenCalledOnce();
    expect(await screen.findByRole('status')).toHaveTextContent('Profile saved successfully.');
  });

  test('validates a blank name without sending a request', async () => {
    const user = userEvent.setup();
    renderProfile();

    const name = await screen.findByRole('textbox', { name: 'Name' });
    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Save profile' }));

    expect(screen.getByText('Name must be between 1 and 100 characters.')).toBeInTheDocument();
    expect(userServiceMocks.updateCurrentUserProfile).not.toHaveBeenCalled();
  });
});
