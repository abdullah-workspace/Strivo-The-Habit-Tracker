import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage, getFieldErrors } from '../utils/apiError';

function validateLogin(values) {
  const errors = {};
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password) {
    errors.password = 'Enter your password.';
  }
  return errors;
}

export default function LoginPage() {
  const { login, sessionError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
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
    const validationErrors = validateLogin(values);
    setErrors(validationErrors);
    setFormError('');
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsLoading(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      navigate(location.state?.from?.pathname || '/app/dashboard', { replace: true });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      setFormError(getApiErrorMessage(error, 'We could not sign you in. Check your connection and try again.'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-focus">Welcome back</p>
      <h1 className="mt-2 text-3xl font-bold leading-9">Log in to Strivo</h1>
      <p className="mt-2 text-sm text-text-secondary">Pick up where your progress left off.</p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        {(formError || sessionError) && (
          <div role="alert" className="rounded-control border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            {formError || sessionError}
          </div>
        )}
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
        <div>
          <div className="relative">
            <Input
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={values.password}
              onChange={updateField}
              error={errors.password}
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
        </div>
        <Button type="submit" className="w-full" loading={isLoading}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        New to Strivo?{' '}
        <Link className="font-semibold text-focus underline-offset-4 hover:underline" to="/register">
          Create an account
        </Link>
      </p>
    </section>
  );
}
