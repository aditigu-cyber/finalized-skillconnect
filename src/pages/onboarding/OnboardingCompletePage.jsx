import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';

export default function OnboardingCompletePage() {
  const { currentUser, completeOnboarding } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleEnter = () => {
    completeOnboarding();
    showToast('You are all set! Welcome to SkillConnect.', 'success');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col justify-between px-6 py-8">
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-between gap-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
              <Icon name="diversity_3" className="text-title-lg" />
            </div>
            <span className="font-headline text-title-lg text-on-surface">SkillConnect</span>
          </div>
          <div className="flex items-center gap-1.5" aria-label="Onboarding step 6 of 6">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-6 h-2 rounded-full bg-primary" />
          </div>
        </header>

        <section className="rounded-2xl bg-surface p-6 sm:p-8 border border-outline-variant shadow-sm text-center space-y-6 my-auto">
          <div className="w-16 h-16 rounded-2xl bg-mint-green text-success flex items-center justify-center mx-auto">
            <Icon name="celebration" weight="duotone" className="text-display-lg-mobile" />
          </div>

          <div className="space-y-2">
            <h1 className="font-headline text-headline-lg text-on-surface">
              Your learning journey starts here.
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              We have curated workshops and community groups in{' '}
              <strong className="text-on-surface">{currentUser?.city || 'Bengaluru'}</strong> for you.
            </p>
          </div>

          <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-muted">Selected City</span>
              <span className="font-label text-label-lg text-primary">{currentUser?.city || 'Bengaluru'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-muted">Preferred Mode</span>
              <span className="font-label text-label-lg text-on-surface">{currentUser?.learningMode || 'Hybrid'}</span>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-muted block mb-1.5">Interests</span>
              <div className="flex flex-wrap gap-1.5">
                {(currentUser?.interests?.length ? currentUser.interests : ['AI & Machine Learning', 'Design']).map(
                  (int) => (
                    <span
                      key={int}
                      className="rounded-full bg-soft-lilac text-primary px-2.5 py-0.5 font-label text-label-sm"
                    >
                      {int}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleEnter}
            className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 transition-colors"
          >
            Go to My Dashboard
          </button>
        </section>

        <div className="text-center font-body text-label-sm text-on-surface-muted">
          Learn Together. Grow Together.
        </div>
      </div>
    </div>
  );
}
