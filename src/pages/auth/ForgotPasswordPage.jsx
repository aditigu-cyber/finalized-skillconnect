import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ForgotPasswordPage() {
  const { resetPassword, isFirebaseConfigured } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setSubmitting(true);
    const res = await resetPassword(email);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSent(true);
    showToast('Password reset email sent!', 'success');
  };

  return (
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col justify-center px-6 py-8">
      <div className="w-full max-w-md mx-auto space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline">
          <span className="material-symbols-outlined text-title-md">arrow_back</span>
          Back to Login
        </Link>

        <div className="rounded-2xl bg-surface p-6 sm:p-8 border border-outline-variant shadow-sm space-y-5">
          <div className="w-12 h-12 rounded-xl bg-soft-lilac text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md">lock_reset</span>
          </div>

          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">Reset your password</h1>
            <p className="mt-1 font-body text-body-md text-on-surface-muted">
              Enter your account email and we will send a Firebase password reset link.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error">
              {error}
            </div>
          )}

          {sent ? (
            <div className="rounded-xl bg-mint-green/60 border border-success/20 p-4 space-y-2">
              <p className="font-title text-title-md text-on-mint-green flex items-center gap-2">
                <span className="material-symbols-outlined text-success">mark_email_read</span>
                Reset email sent
              </p>
              <p className="font-body text-body-md text-on-mint-green">
                Check the inbox for <strong>{email}</strong> and follow the link to choose a new password.
              </p>
              <Link
                to="/login"
                className="inline-block mt-2 rounded-full bg-primary text-on-primary px-5 py-2 font-label text-label-lg"
              >
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-label text-label-lg text-on-surface mb-1.5">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || !isFirebaseConfigured}
                className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
