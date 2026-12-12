import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INTEREST_OPTIONS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';

export default function SelectInterestsPage() {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selected, setSelected] = useState(currentUser?.interests || ['AI & Machine Learning', 'Design']);

  const toggleInterest = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleContinue = () => {
    if (selected.length === 0) {
      showToast('Please select at least one interest to personalize workshops.', 'error');
      return;
    }
    updateProfile({ interests: selected });
    navigate('/onboarding/city');
  };

  return (
    <div className="min-h-dvh w-full bg-soft-lilac text-on-surface flex flex-col justify-between px-6 py-8">
      {/* Wider from 768 px so the three-column grid has room for its longest word, "Entrepreneurship". */}
      <div className="w-full max-w-lg md:max-w-2xl mx-auto flex-1 flex flex-col justify-between gap-6">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-11 h-11 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            aria-label="Go back"
          >
            <Icon name="arrow_back" className="text-headline-md" />
          </button>
          <div className="flex items-center gap-1.5" role="img" aria-label="Onboarding step 3 of 6">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-6 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
          </div>
          <span className="font-label text-label-sm text-primary">{selected.length} selected</span>
        </header>

        <section className="space-y-6 my-auto">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">What sparks your curiosity?</h1>
            <p className="mt-1.5 max-w-xl font-body text-body-lg text-on-surface-muted">
              Pick topics you want to explore. We will recommend workshops and communities tailored to you.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {INTEREST_OPTIONS.map((item) => {
              const isSelected = selected.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleInterest(item.id)}
                  className={`min-h-14 rounded-xl p-3 md:p-4 text-left border transition-colors duration-state-change flex flex-col gap-2.5 ${
                    isSelected
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-lavender'
                  }`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-on-primary/20 text-on-primary' : 'bg-soft-lilac text-primary'
                      }`}
                    >
                      <Icon name={item.icon} weight="duotone" className="text-title-md" />
                    </span>
                    {/* The check shows the choice without relying on the colour change alone. */}
                    <span
                      className={`w-[22px] h-[22px] rounded-[6px] border flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-on-primary border-on-primary text-primary' : 'bg-surface border-outline'
                      }`}
                    >
                      {isSelected && <Icon name="check" className="text-body-md" />}
                    </span>
                  </span>
                  <span className="min-w-0 break-words font-label text-label-lg leading-tight">{item.label}</span>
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
            Continue to City Selection
          </button>
        </footer>
      </div>
    </div>
  );
}
