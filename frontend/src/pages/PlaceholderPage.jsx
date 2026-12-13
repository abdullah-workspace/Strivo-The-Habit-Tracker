import { useLocation } from 'react-router-dom';
import { Award, BarChart3, CalendarCheck2, LayoutDashboard, Settings, UserRound, WandSparkles } from 'lucide-react';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';

const pages = {
  '/app/dashboard': {
    title: 'Dashboard',
    description: 'A clear view of your practice and the progress you make over time.',
    emptyTitle: 'Your progress starts with a habit',
    emptyDescription: 'Create a habit and return here to see your progress. No activity is available yet.',
    icon: LayoutDashboard
  },
  '/app/habits': {
    title: 'My Habits',
    description: 'Create routines that support the person you want to become.',
    emptyTitle: 'Your habit list is ready',
    emptyDescription: 'When habit management is available, your personal routines will appear here.',
    icon: WandSparkles
  },
  '/app/tracking': {
    title: 'Daily Tracking',
    description: 'Check in with the habits scheduled for your day.',
    emptyTitle: 'Nothing to track just yet',
    emptyDescription: 'Your scheduled habits will appear here when you have created them.',
    icon: CalendarCheck2
  },
  '/app/analytics': {
    title: 'Analytics',
    description: 'Understand your consistency and reflect on your progress.',
    emptyTitle: 'Your story is still beginning',
    emptyDescription: 'Complete habits over time to see your real analytics here.',
    icon: BarChart3
  },
  '/app/achievements': {
    title: 'Achievements',
    description: 'Celebrate milestones earned through your real habit activity.',
    emptyTitle: 'Your milestones are ahead',
    emptyDescription: 'Achievements will appear here as you reach them.',
    icon: Award
  },
  '/app/profile': {
    title: 'Profile',
    description: 'Your identity and personal preferences.',
    emptyTitle: 'Profile details',
    emptyDescription: 'Profile editing will be available in a later step.',
    icon: UserRound
  },
  '/app/settings': {
    title: 'Settings',
    description: 'Adjust your Strivo experience.',
    emptyTitle: 'Your preferences',
    emptyDescription: 'More settings will be available in a later step. You can change the theme from the navigation.',
    icon: Settings
  }
};

export default function PlaceholderPage() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const page = pages[pathname] || pages['/app/dashboard'];
  const Icon = page.icon;

  return (
    <div className="mx-auto max-w-content">
      <header className="mb-7">
        <p className="text-sm text-text-secondary">
          {user?.name ? `A steady step at a time, ${user.name}.` : 'Build Better. Become Better.'}
        </p>
        <h1 className="mt-1 text-[30px] font-bold leading-9 tracking-tight">{page.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-text-secondary">{page.description}</p>
      </header>
      <Card className="min-h-[22rem] p-0">
        <EmptyState
          icon={Icon}
          title={page.emptyTitle}
          description={page.emptyDescription}
        />
      </Card>
    </div>
  );
}
