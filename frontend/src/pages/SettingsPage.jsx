import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getApiErrorMessage } from '../utils/apiError';

const themes = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' }
];

export default function SettingsPage() {
  const { logout } = useAuth();
  const { theme, themePreference, setTheme } = useTheme();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  async function handleLogout() {
    setLogoutError('');
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(getApiErrorMessage(error, 'We could not confirm sign out. Please try again.'));
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-content space-y-6">
      <header>
        <h1 className="text-[30px] font-bold leading-9 tracking-tight text-text-primary">Settings</h1>
        <p className="mt-2 text-sm text-text-secondary">Adjust your Strivo experience.</p>
      </header>

      <Card as="section" aria-labelledby="appearance-title" className="max-w-2xl">
        <h2 id="appearance-title" className="font-semibold text-text-primary">Appearance</h2>
        <p className="mt-1 text-sm text-text-secondary">Choose a theme or follow your device preference.</p>
        <div role="group" aria-label="Theme preference" className="mt-4 flex flex-wrap gap-2">
          {themes.map(({ value, label }) => (
            <Button
              key={value}
              variant={themePreference === value ? 'primary' : 'secondary'}
              aria-pressed={themePreference === value}
              onClick={() => setTheme(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <p className="mt-3 text-xs text-text-secondary" role="status" aria-live="polite">
          {themePreference === 'system'
            ? `System preference is currently ${theme}.`
            : `${theme === 'dark' ? 'Dark' : 'Light'} theme is selected.`}
        </p>
      </Card>

      <Card as="section" aria-labelledby="timezone-title" className="max-w-2xl">
        <h2 id="timezone-title" className="font-semibold text-text-primary">Timezone</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Your timezone controls the calendar dates used for tracking and analytics.
        </p>
        <Button as={Link} to="/app/profile" variant="secondary" className="mt-4">
          Manage timezone in Profile
        </Button>
      </Card>

      <Card as="section" aria-labelledby="account-title" className="max-w-2xl">
        <h2 id="account-title" className="font-semibold text-text-primary">Account</h2>
        <p className="mt-1 text-sm text-text-secondary">Sign out of your Strivo account on this device.</p>
        {logoutError && <p role="alert" className="mt-3 text-sm text-danger">{logoutError}</p>}
        <Button
          variant="destructive"
          loading={isLoggingOut}
          onClick={handleLogout}
          className="mt-4"
        >
          Sign out
        </Button>
      </Card>
    </div>
  );
}
