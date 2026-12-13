import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage, getFieldErrors } from '../utils/apiError';

function getBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function validateRegistration(values) {
  const errors = {};
  if (!values.name.trim()) {
    errors.name = 'Enter your name.';
  } else if (values.name.trim().length > 100) {
    errors.name = 'Your name must be 100 characters or fewer.';
  }
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  } else if (new TextEncoder().encode(values.password).length > 72) {
    errors.password = 'Password must be at most 72 bytes.';
  }
  if (!values.timezone.trim()) {
    errors.timezone = 'Enter a timezone.';
  } else {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: values.timezone }).format();
    } catch {
      errors.timezone = 'Enter a valid timezone, such as America/New_York.';
    }
  }
  return errors;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    timezone: getBrowserTimezone()
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateRegistration(values);
    setErrors(validationErrors);
    setFormError('');
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsLoading(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        timezone: values.timezone.trim()
      });
      navigate('/app/dashboard', { replace: true });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getApiErrorMessage(error, 'We could not create your account. Check your connection and try again.'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-focus">Begin your practice</p>
      <h1 className="mt-2 text-3xl font-bold leading-9">Create your account</h1>
      <p className="mt-2 text-sm text-text-secondary">A few details are all you need to get started.</p>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            {formError}
          </div>
        )}
        <Input
          label="Name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={updateField}
          error={errors.name}
          maxLength={100}
          required
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          value={values.email}
          onChange={updateField}
          error={errors.email}
          required
        />
        <div className="relative">
          <Input
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={values.password}
            onChange={updateField}
            error={errors.password}
            hint={!errors.password ? 'At least 8 characters.' : undefined}
            className="pr-12"
            required
          />
          <button
            type="button"
            className="absolute right-0 top-6 flex min-h-11 min-w-11 items-center justify-center rounded-control text-text-secondary hover:text-text-primary"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword
              ? <EyeOff aria-hidden="true" className="h-5 w-5" />
              : <Eye aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>
        <Input
          label="Timezone"
          name="timezone"
          type="text"
          autoComplete="off"
          value={values.timezone}
          onChange={updateField}
          error={errors.timezone}
          hint={!errors.timezone ? 'Used to keep your habit dates in local time.' : undefined}
          required
        />
        <Button type="submit" className="mt-2 w-full" loading={isLoading}>
          Create account
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-text-secondary">
        Already have an account?{' '}
        <Link className="font-semibold text-focus underline-offset-4 hover:underline" to="/login">
          Log in
        </Link>
      </p>
    </section>
  );
}
