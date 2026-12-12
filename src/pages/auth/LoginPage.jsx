import React, { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';
import Icon from '../../components/common/Icon';

export default function LoginPage() {
  const { login, isFirebaseConfigured, authError } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const routeForRole = (user) => {
    if (user.role === 'admin') return '/admin';
    if (user.role === 'conductor') return '/conductor';
    if (!user.onboardingCompleted) return '/onboarding/interests';
    return '/dashboard';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    showToast(`Welcome back, ${res.user.fullName}!`, 'success');
    navigate(routeForRole(res.user));
  };

  return (
    <AuthLayout
      headerAction={
        <Link
          to="/register"
          className="inline-flex items-center justify-center min-h-11 min-w-11 px-1 font-label text-label-lg text-primary hover:underline"
        >
          Create account
        </Link>
      }
    >
      <div className="rounded-2xl bg-surface p-6 sm:p-8 border border-outline-variant shadow-sm space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-lilac px-3 py-1 font-label text-label-sm text-primary mb-3">
            <Icon name="verified_user" className="text-body-md" />
            SkillConnect Account Sign In
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">Welcome back</h1>
          <p className="mt-1 font-body text-body-md text-on-surface-muted">
            Sign in with your email and password. You will be routed to your dashboard automatically.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="rounded-xl bg-warm-cream border border-outline-variant px-4 py-3 text-body-md text-on-warm-cream">
            Firebase credentials are not configured. Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env</code> and restart Vite.
          </div>
        )}

        {(error || authError) && (
          <div role="alert" className="rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error flex items-center gap-2">
            <Icon name="error" className="text-title-md shrink-0" />
            <span>{error || authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor={emailId} className="block font-label text-label-lg text-on-surface mb-2">Email address</label>
            <input
              id={emailId}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
            />
          </div>

          <div>
            {/* The link's box fills the band between the two inputs (16 px gap + label line + 8 px),
                so it is a 44 px tap target without overlapping either input. */}
            <div className="flex items-stretch justify-between gap-3 mb-2">
              <label htmlFor={passwordId} className="self-center font-label text-label-lg text-on-surface">Password</label>
              <Link
                to="/forgot-password"
                className="-mt-4 -mb-2 pt-4 pb-2 min-h-11 inline-flex items-center font-label text-label-sm text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id={passwordId}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isFirebaseConfigured}
            className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center font-body text-body-md text-on-surface-muted pt-2 border-t border-outline-variant">
          New to SkillConnect?{' '}
          <Link to="/register" className="inline-flex items-center min-h-11 font-label text-primary hover:underline">
            Create a participant account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
