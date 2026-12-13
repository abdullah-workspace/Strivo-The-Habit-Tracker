import {
  AlertCircle,
  Award,
  BarChart3,
  CalendarCheck2,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
  WandSparkles
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Brand from '../components/Brand';
import Button from '../components/Button';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../utils/apiError';

const navigation = [
  { label: 'Dashboard', to: '/app/dashboard', icon: LayoutDashboard },
  { label: 'My Habits', to: '/app/habits', icon: WandSparkles },
  { label: 'Daily Tracking', to: '/app/tracking', icon: CalendarCheck2 },
  { label: 'Analytics', to: '/app/analytics', icon: BarChart3 },
  { label: 'Achievements', to: '/app/achievements', icon: Award },
  { label: 'Profile', to: '/app/profile', icon: UserRound },
  { label: 'Settings', to: '/app/settings', icon: Settings }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setLogoutError('');
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'We could not confirm sign out. Please try again.'
      );
      setLogoutError(message);
      showToast(message, 'error');
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
        <div className="px-2"><Brand /></div>
        <nav aria-label="Main navigation" className="mt-10 flex-1 space-y-1">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-control border border-transparent px-3 text-sm font-medium transition-colors ${isActive ? 'bg-primary text-primary-foreground dark:border-accent' : 'text-text-secondary hover:bg-sand hover:text-text-primary'}`}
            >
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border pt-4">
          <ThemeToggle />
          <Button
            variant="ghost"
            className="mt-1 w-full justify-start text-text-secondary"
            loading={isLoggingOut}
            onClick={handleLogout}
          >
            <LogOut aria-hidden="true" className="h-5 w-5 shrink-0" />
            Sign out
          </Button>
          {logoutError && <p className="mt-2 text-xs text-danger">{logoutError}</p>}
          <div className="mt-4 border-t border-border px-3 pt-4">
            <p className="truncate text-sm font-semibold text-text-primary">{user?.name}</p>
            <p className="truncate text-xs text-text-secondary">{user?.email}</p>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur lg:hidden">
        <Brand />
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <Button
            variant="ghost"
            className="min-w-11 px-2"
            aria-label="Sign out"
            loading={isLoggingOut}
            onClick={handleLogout}
          >
            <LogOut aria-hidden="true" className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-content px-4 pb-28 pt-6 sm:px-6 lg:ml-60 lg:px-8 lg:pb-10 lg:pt-8">
        {logoutError && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-5 flex items-start gap-2 rounded-control border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm text-danger"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{logoutError}</span>
          </div>
        )}
        <Outlet />
      </main>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex overflow-x-auto border-t border-border bg-surface px-1 pb-[env(safe-area-inset-bottom)] pt-1 lg:hidden"
      >
        {navigation.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) => `flex min-h-14 min-w-[4.25rem] flex-1 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium ${isActive ? 'text-focus' : 'text-text-secondary'}`}
          >
            <Icon aria-hidden="true" className="h-5 w-5" />
            <span className="whitespace-nowrap">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
