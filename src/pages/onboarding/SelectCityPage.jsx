import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CITIES } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SelectCityPage() {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState(currentUser?.city || 'Bengaluru');

  const filtered = CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.state.toLowerCase().includes(query.toLowerCase())
  );

  const handleContinue = () => {
    if (!selectedCity) {
      showToast('Please select a city.', 'error');
      return;
    }
    updateProfile({ city: selectedCity });
    navigate('/onboarding/mode');
  };

  return (
    <div className="min-h-screen w-full bg-soft-lilac text-on-surface flex flex-col justify-between px-6 py-8">
      <div className="w-full max-w-lg mx-auto flex-1 flex flex-col justify-between gap-6">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            aria-label="Go back"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex items-center gap-1.5" aria-label="Onboarding step 4 of 6">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-6 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
          </div>
          <span className="font-label text-label-sm text-primary">Step 4/6</span>
        </header>

        <section className="space-y-5 my-auto">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">Where are you learning from?</h1>
            <p className="mt-1.5 font-body text-body-lg text-on-surface-muted">
              Select your city to discover nearby in-person workshops. You can switch cities anytime.
            </p>
          </div>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-muted">
              <span className="material-symbols-outlined text-title-lg">search</span>
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Bengaluru, Hubballi, Dharwad, Pune..."
              className="w-full rounded-full bg-surface border border-outline-variant pl-11 pr-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filtered.map((city) => {
              const active = selectedCity === city.name;
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => setSelectedCity(city.name)}
                  className={`w-full rounded-xl p-4 text-left border flex items-center justify-between gap-3 transition-all ${
                    active
                      ? 'bg-surface border-primary ring-2 ring-lavender/50 shadow-sm'
                      : 'bg-surface border-outline-variant hover:border-lavender'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-primary text-on-primary' : 'bg-soft-lilac text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined">location_city</span>
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-on-surface">
                        {city.name}, {city.state}
                      </h2>
                      <p className="font-body text-label-sm text-on-surface-muted truncate">
                        {city.tag} · {city.learners} learners
                      </p>
                    </div>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                      active ? 'bg-primary border-primary text-on-primary' : 'border-outline'
                    }`}
                  >
                    {active && <span className="material-symbols-outlined text-body-md">check</span>}
                  </span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-center py-6 font-body text-body-md text-on-surface-muted">
                No matching cities found. Try another search.
              </p>
            )}
          </div>
        </section>

        <footer>
          <button
            type="button"
            onClick={handleContinue}
            className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 transition-colors"
          >
            Continue with {selectedCity}
          </button>
        </footer>
      </div>
    </div>
  );
}
