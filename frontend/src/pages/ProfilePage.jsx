import { useEffect, useMemo, useState } from 'react';
import Card from '../components/Card';
import ErrorState from '../components/ErrorState';
import Input from '../components/Input';
import Select from '../components/Select';
import Skeleton from '../components/Skeleton';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { getCurrentUserProfile, updateCurrentUserProfile } from '../services/userService';
import { getApiErrorMessage, getFieldErrors } from '../utils/apiError';

const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const supportedTimeZones = typeof Intl.supportedValuesOf === 'function'
  ? Intl.supportedValuesOf('timeZone')
  : [browserTimeZone];
const timeZoneList = [...new Set(['UTC', browserTimeZone, ...supportedTimeZones])].sort();

function isValidTimeZone(value) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch (_error) {
    return false;
  }
}

function ProfileSkeleton() {
  return (
    <Card aria-label="Loading profile" className="space-y-5">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-28" />
    </Card>
  );
}

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', timezone: browserTimeZone });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');
    getCurrentUserProfile()
      .then(({ user }) => {
        if (!active) return;
        setProfile(user);
        setForm({ name: user.name, timezone: user.timezone });
      })
      .catch((error) => {
        if (active) setLoadError(getApiErrorMessage(error, 'We could not load your profile.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const timeZoneOptions = useMemo(() => {
    const available = new Set([...timeZoneList, profile?.timezone].filter(Boolean));
    return [...available].sort().map((timezone) => ({ value: timezone, label: timezone }));
  }, [profile?.timezone]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: '' }));
    setFormError('');
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSuccess('');
    const name = form.name.trim();
    const errors = {};
    if (!name || name.length > 100) {
      errors.name = 'Name must be between 1 and 100 characters.';
    }
    if (!isValidTimeZone(form.timezone) || form.timezone.length > 100) {
      errors.timezone = 'Choose a valid timezone.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    try {
      await updateCurrentUserProfile({ name, timezone: form.timezone });
      const currentUser = await refreshUser();
      setProfile(currentUser);
      setForm({ name: currentUser.name, timezone: currentUser.timezone });
      setSuccess('Profile saved successfully.');
    } catch (error) {
      setFieldErrors(error.fieldErrors || getFieldErrors(error));
      setFormError(getApiErrorMessage(error, 'We could not save your profile.'));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-content space-y-6">
        <Skeleton className="h-9 w-48" />
        <ProfileSkeleton />
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="mx-auto max-w-content">
        <ErrorState
          description={loadError}
          onRetry={() => setRefreshKey((key) => key + 1)}
        />
      </div>
    );
  }
  if (!profile) return null;

  return (
    <div className="mx-auto max-w-content space-y-6">
      <header>
        <h1 className="text-[30px] font-bold leading-9 tracking-tight text-text-primary">Profile</h1>
        <p className="mt-2 text-sm text-text-secondary">Update your name and the timezone used for your habit dates.</p>
      </header>

      <Card className="max-w-2xl">
        <div className="mb-5">
          <p className="text-sm font-medium text-text-primary">{profile.email}</p>
          <p className="mt-1 text-xs text-text-secondary">Your email address cannot be changed here.</p>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <Input
            label="Name"
            autoComplete="name"
            maxLength={100}
            value={form.name}
            error={fieldErrors.name}
            onChange={(event) => updateField('name', event.target.value)}
          />
          <Select
            label="Timezone"
            value={form.timezone}
            error={fieldErrors.timezone}
            onChange={(event) => updateField('timezone', event.target.value)}
            options={timeZoneOptions}
          />
          {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
          {success && <p role="status" aria-live="polite" className="text-sm text-success">{success}</p>}
          <Button type="submit" loading={isSaving}>Save profile</Button>
        </form>
      </Card>
    </div>
  );
}
