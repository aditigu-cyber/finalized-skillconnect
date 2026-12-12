import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login, isFirebaseConfigured, authError } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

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
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col justify-center px-6 py-8">
      <div className="w-full max-w-md mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">diversity_3</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-none">SkillConnect</span>
              <span className="font-body text-label-sm text-on-surface-muted mt-0.5">Learn Together. Grow Together.</span>
            </div>
          </Link>
          <Link to="/register" className="font-label text-label-lg text-primary hover:underline">
            Create account
          </Link>
        </header>

        <div className="rounded-2xl bg-surface p-6 sm:p-8 border border-outline-variant shadow-sm space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-lilac px-3 py-1 font-label text-label-sm text-primary mb-3">
              <span className="material-symbols-outlined text-body-md">verified_user</span>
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
            <div className="rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error flex items-center gap-2">
              <span className="material-symbols-outlined text-title-md shrink-0">error</span>
              <span>{error || authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-label text-label-lg text-on-surface">Password</label>
                <Link to="/forgot-password" className="font-label text-label-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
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
            <Link to="/register" className="font-label text-primary hover:underline">
              Create a participant account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
