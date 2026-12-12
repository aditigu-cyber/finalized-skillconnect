import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import WorkshopCard from '../../components/common/WorkshopCard';
import { CITIES } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

export default function CitiesPage() {
  const { currentUser, updateProfile } = useAuth();
  const { workshops } = useApp();
  const { showToast } = useToast();

  const [selectedCity, setSelectedCity] = useState(currentUser?.city || 'Bengaluru');
  const [includeOnline, setIncludeOnline] = useState(true);

  const cityWorkshops = workshops.filter(
    (w) =>
      w.published &&
      w.status === 'upcoming' &&
      (w.city === selectedCity || (includeOnline && w.learningMode === 'Online'))
  );

  const handleSetMyCity = (cityName) => {
    setSelectedCity(cityName);
    updateProfile({ city: cityName });
    showToast(`Your preferred city is now ${cityName}`, 'success');
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-headline-lg text-on-surface">
              Discover what's happening around you.
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted mt-1">
              Browse active learning cities across India or switch your primary city anytime.
            </p>
          </div>
          <div className="rounded-full bg-soft-lilac px-4 py-2 font-label text-label-lg text-primary inline-flex items-center gap-2 self-start">
            <span className="material-symbols-outlined text-title-md">my_location</span>
            My City: {currentUser?.city || 'Bengaluru'}
          </div>
        </div>

        {/* Active Learning Cities Grid */}
        <section className="space-y-4">
          <h2 className="font-headline text-headline-md text-on-surface">Active learning cities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CITIES.map((city) => {
              const count = workshops.filter(
                (w) => w.published && w.status === 'upcoming' && w.city === city.name
              ).length;
              const isSelected = selectedCity === city.name;
              const isMyCity = currentUser?.city === city.name;

              return (
                <div
                  key={city.name}
                  onClick={() => setSelectedCity(city.name)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedCity(city.name)}
                  className={`rounded-xl p-5 border cursor-pointer transition-all flex flex-col justify-between gap-4 ${
                    isSelected
                      ? 'bg-surface border-primary ring-2 ring-lavender/40 shadow-sm'
                      : 'bg-surface border-outline-variant hover:border-lavender'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-headline text-title-lg text-on-surface">{city.name}</h3>
                        <p className="font-label text-label-sm text-on-surface-muted">{city.state}</p>
                      </div>
                      <span className="rounded-full bg-soft-lilac text-primary px-3 py-1 font-mono text-mono-sm">
                        {count} upcoming
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-muted">{city.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
                    <span className="font-label text-label-sm text-on-surface-muted">
                      {city.learners} active learners
                    </span>
                    {isMyCity ? (
                      <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
                        <span className="material-symbols-outlined text-body-md">check_circle</span>
                        My City
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSetMyCity(city.name);
                        }}
                        className="rounded-full bg-soft-lilac text-primary px-3 py-1 font-label text-label-sm hover:bg-surface-container-high"
                      >
                        Set as My City
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workshops in Selected City */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Upcoming in {selectedCity}
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                {cityWorkshops.length} session{cityWorkshops.length === 1 ? '' : 's'} available
              </p>
            </div>

            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 font-body text-body-md text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeOnline}
                  onChange={(e) => setIncludeOnline(e.target.checked)}
                  className="rounded border-outline text-primary focus:ring-primary"
                />
                Include Online workshops
              </label>
              <Link
                to={`/discover?city=${encodeURIComponent(selectedCity)}`}
                className="font-label text-label-lg text-primary hover:underline"
              >
                Open in Discovery
              </Link>
            </div>
          </div>

          {cityWorkshops.length === 0 ? (
            <div className="rounded-2xl bg-surface border border-outline-variant p-10 text-center space-y-3">
              <span className="material-symbols-outlined text-display-lg text-primary">location_searching</span>
              <p className="font-headline text-title-lg text-on-surface">
                No upcoming in-person workshops in {selectedCity} yet
              </p>
              <p className="font-body text-body-md text-on-surface-muted">
                Enable Online workshops above or explore nearby cities like Bengaluru or Hubballi.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {cityWorkshops.map((ws) => (
                <WorkshopCard key={ws.id} workshop={ws} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
