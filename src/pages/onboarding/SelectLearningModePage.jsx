import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LEARNING_MODES } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/common/Icon';

export default function SelectLearningModePage() {
  const { currentUser, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState(currentUser?.learningMode || 'Hybrid');

  const handleContinue = () => {
    updateProfile({ learningMode: mode });
    navigate('/onboarding/complete');
  };

  return (
    <div className="min-h-dvh w-full bg-soft-lilac text-on-surface flex flex-col justify-between px-6 py-8">
      <div className="w-full max-w-lg mx-auto flex-1 flex flex-col justify-between gap-6">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-11 h-11 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            aria-label="Go back"
          >
            <Icon name="arrow_back" className="text-headline-md" />
          </button>
          <div className="flex items-center gap-1.5" role="img" aria-label="Onboarding step 5 of 6">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-6 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-outline" />
          </div>
          <span className="font-label text-label-sm text-primary">Step 5/6</span>
        </header>

        <section className="space-y-6 my-auto">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">How do you like to learn?</h1>
            <p className="mt-1.5 font-body text-body-lg text-on-surface-muted">
              Choose your preferred workshop format. You can always filter for any mode later.
            </p>
          </div>

          <div className="space-y-3">
            {LEARNING_MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`w-full rounded-2xl p-5 text-left border flex items-start gap-4 transition-all ${
                    active
                      ? 'bg-surface border-primary ring-2 ring-lavender/50 shadow-sm'
                      : 'bg-surface border-outline-variant hover:border-lavender'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-primary text-on-primary' : 'bg-soft-lilac text-primary'
                    }`}
                  >
                    <Icon name={item.icon} className="text-headline-md" />
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* Below 640 px the badge takes its own line under the title instead of squeezing it. */}
                    <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                      <h2 className="font-headline text-title-lg text-on-surface">{item.title}</h2>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-soft-lilac text-primary px-2.5 py-0.5 font-label text-label-sm">
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-1 font-body text-body-md text-on-surface-muted">{item.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <footer>
          <button
            type="button"
            onClick={handleContinue}
            className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 transition-colors"
          >
            Finish Setup
          </button>
        </footer>
      </div>
    </div>
  );
}
