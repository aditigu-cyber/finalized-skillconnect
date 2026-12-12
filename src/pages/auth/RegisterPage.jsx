import React, { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';
import Icon from '../../components/common/Icon';

export default function RegisterPage() {
  const { registerAccount, isFirebaseConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !password) {
      setError('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await registerAccount({ fullName, email, password });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast('Account created! Welcome to SkillConnect.', 'success');
    navigate('/onboarding/interests');
  };

  return (
    <AuthLayout
      headerAction={
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 sm:gap-1.5" role="img" aria-label="Onboarding step 2 of 6">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-primary" />
            <span className="w-5 h-1.5 sm:w-6 sm:h-2 rounded-full bg-primary" />
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-outline" />
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-outline" />
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-outline" />
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-outline" />
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center min-h-11 min-w-11 px-1 font-label text-label-lg text-primary hover:underline"
          >
            Login
          </Link>
        </div>
      }
    >
      <div className="rounded-2xl bg-surface p-6 sm:p-8 border border-outline-variant shadow-sm space-y-5">
        <div>
          <span className="inline-block rounded-full bg-soft-lilac px-3 py-1 font-label text-label-sm text-primary mb-2">
            Participant Registration
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">Create your account</h1>
          <p className="mt-1 font-body text-body-md text-on-surface-muted">
            Join workshops and connect with learning communities across India.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="rounded-xl bg-warm-cream border border-outline-variant px-4 py-3 text-body-md text-on-warm-cream">
            Firebase credentials are not configured in <code className="font-mono">.env</code>.
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error flex items-center gap-2">
            <Icon name="error" className="text-title-md shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor={nameId} className="block font-label text-label-lg text-on-surface mb-1">Full name</label>
            <input
              id={nameId}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aarav Kulkarni"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={emailId} className="block font-label text-label-lg text-on-surface mb-1">Email address</label>
            <input
              id={emailId}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@example.com"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={passwordId} className="block font-label text-label-lg text-on-surface mb-1">Password</label>
              <input
                id={passwordId}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor={confirmId} className="block font-label text-label-lg text-on-surface mb-1">Confirm password</label>
              <input
                id={confirmId}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !isFirebaseConfigured}
            className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
