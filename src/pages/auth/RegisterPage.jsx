import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { registerAccount, isFirebaseConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('PARTICIPANT');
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
    const res = await registerAccount({ fullName, email, password, role });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast('Account created! Welcome to SkillConnect.', 'success');
    if (res.user.role === 'admin') {
      navigate('/admin');
    } else if (res.user.role === 'conductor') {
      navigate('/conductor');
    } else {
      navigate('/onboarding/interests');
    }
  };

  return (
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col justify-between px-6 py-8">
      <div className="w-full max-w-md mx-auto space-y-6 my-auto">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-headline-md">diversity_3</span>
            </div>
            <span className="font-headline text-title-lg text-on-surface">SkillConnect</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-label="Onboarding step 2 of 6">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="w-6 h-2 rounded-full bg-primary" />
              <span className="w-2 h-2 rounded-full bg-outline" />
              <span className="w-2 h-2 rounded-full bg-outline" />
              <span className="w-2 h-2 rounded-full bg-outline" />
              <span className="w-2 h-2 rounded-full bg-outline" />
            </div>
            <Link to="/login" className="font-label text-label-lg text-primary hover:underline">
              Login
            </Link>
          </div>
        </header>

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
            <div className="rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error flex items-center gap-2">
              <span className="material-symbols-outlined text-title-md shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1">Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Kulkarni"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-label text-label-lg text-on-surface mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars"
                  className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-lg text-on-surface mb-1">Confirm password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter"
                  className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1.5">
                Register As
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'PARTICIPANT', label: 'Participant', icon: 'person' },
                  { id: 'CONDUCTOR', label: 'Conductor', icon: 'assignment_ind' },
                  { id: 'ADMIN', label: 'Admin', icon: 'admin_panel_settings' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`rounded-xl py-2.5 px-2 border font-label text-label-sm flex flex-col items-center gap-1 transition-colors ${
                      role === r.id
                        ? 'bg-soft-lilac border-primary text-primary'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-muted'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md">{r.icon}</span>
                    {r.label}
                  </button>
                ))}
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
      </div>
    </div>
  );
}
