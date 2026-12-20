import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CalendarCheck2,
  CheckCircle2,
  Flag,
  Flame,
  Target,
  Trophy
} from 'lucide-react';
import Badge from '../components/Badge';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import ProgressBar from '../components/ProgressBar';
import Skeleton from '../components/Skeleton';
import { getMyAchievements } from '../services/achievementService';
import { getApiErrorMessage } from '../utils/apiError';

const iconsByName = {
  'check-circle': CheckCircle2,
  flag: Flag,
  flame: Flame,
  award: Award,
  'calendar-check': CalendarCheck2,
  target: Target,
  trophy: Trophy
};

const filters = [
  { value: 'all', label: 'All' },
  { value: 'unlocked', label: 'Unlocked' },
  { value: 'locked', label: 'Locked' }
];

function formatUnlockedDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(value));
}

function AchievementsSkeleton() {
  return (
    <div aria-label="Loading achievements" className="space-y-5">
      <Card className="space-y-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-8 w-1/2" />
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Card key={item} className="space-y-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-2 w-full" />
          </Card>
        ))}
      </div>
    </div>
  );
}

function AchievementCard({ achievement }) {
  const isUnlocked = achievement.status === 'unlocked';
  const Icon = iconsByName[achievement.icon] || Award;

  return (
    <Card
      as="article"
      className={`flex h-full flex-col gap-4 ${isUnlocked ? 'border-accent/50' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${isUnlocked ? 'bg-accent/20 text-text-primary' : 'bg-sand text-sand-foreground'}`}>
          <Icon aria-hidden="true" className="h-6 w-6" />
        </span>
        <Badge variant={isUnlocked ? 'unlocked' : 'locked'}>
          {isUnlocked ? 'Unlocked' : 'Locked'}
        </Badge>
      </div>
      <div className="flex-1">
        <h2 className="text-base font-semibold text-text-primary">{achievement.name}</h2>
        <p className="mt-1 text-sm text-text-secondary">{achievement.description}</p>
      </div>
      <ProgressBar
        value={achievement.progress}
        max={100}
        ariaLabel={`${achievement.name} progress`}
        label={<span>{achievement.progress}% complete</span>}
        fillClassName={isUnlocked ? 'bg-accent' : 'bg-text-secondary'}
      />
      {isUnlocked && achievement.unlockedAt && (
        <p className="text-xs text-text-secondary">Unlocked {formatUnlockedDate(achievement.unlockedAt)}</p>
      )}
    </Card>
  );
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    getMyAchievements()
      .then((response) => {
        if (active) setAchievements(response.achievements);
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'We could not load your achievements.'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const unlockedCount = useMemo(
    () => achievements.filter((achievement) => achievement.status === 'unlocked').length,
    [achievements]
  );
  const visibleAchievements = useMemo(
    () => achievements.filter((achievement) => filter === 'all' || achievement.status === filter),
    [achievements, filter]
  );

  if (isLoading) {
    return <div className="mx-auto max-w-content"><AchievementsSkeleton /></div>;
  }
  if (error) {
    return (
      <div className="mx-auto max-w-content">
        <ErrorState description={error} onRetry={() => setRefreshKey((key) => key + 1)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-content space-y-6">
      <header>
        <h1 className="text-[30px] font-bold leading-9 tracking-tight text-text-primary">Achievements</h1>
        <p className="mt-2 text-sm text-text-secondary">Milestones earned through your real habit activity.</p>
      </header>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-text-secondary">Your milestones</p>
          <p className="mt-1 text-2xl font-bold text-text-primary">
            {unlockedCount} <span className="text-base font-medium text-text-secondary">unlocked</span>
          </p>
        </div>
        <p className="text-sm text-text-secondary">{achievements.length} total achievements</p>
      </Card>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter achievements">
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`min-h-11 rounded-control border px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${filter === value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-surface text-text-primary hover:bg-sand'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {achievements.length === 0 ? (
        <Card className="p-0">
          <EmptyState
            icon={Award}
            title="No achievements available"
            description="Achievement definitions will appear here when they are available."
          />
        </Card>
      ) : visibleAchievements.length === 0 ? (
        <Card className="p-0">
          <EmptyState
            icon={Award}
            title={`No ${filter} achievements`}
            description={`There are no ${filter} milestones to show right now.`}
          />
        </Card>
      ) : (
        <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleAchievements.map((achievement) => (
            <AchievementCard key={achievement.id} achievement={achievement} />
          ))}
        </div>
      )}
    </div>
  );
}
