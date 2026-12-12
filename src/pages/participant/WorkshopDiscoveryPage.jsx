import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import WorkshopCard from '../../components/common/WorkshopCard';
import { useApp } from '../../context/AppContext';
import { CITIES, WORKSHOP_CATEGORIES } from '../../data/mockData';
import Icon from '../../components/common/Icon';

export default function WorkshopDiscoveryPage() {
  const { workshops } = useApp();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState(searchParams.get('city') || 'All');
  const [mode, setMode] = useState('All');
  const [statusFilter, setStatusFilter] = useState('upcoming');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('soonest');

  const filtered = useMemo(() => {
    return workshops
      .filter((w) => w.published)
      .filter((w) => {
        if (statusFilter !== 'all' && w.status !== statusFilter) return false;
        if (category !== 'All' && w.category !== category) return false;
        if (city !== 'All' && w.city !== city) return false;
        if (mode !== 'All' && w.learningMode !== mode) return false;
        if (onlyAvailable && w.registeredCount >= w.capacity) return false;
        if (dateFilter && w.date < dateFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const hit =
            w.title.toLowerCase().includes(q) ||
            w.description.toLowerCase().includes(q) ||
            w.organizerName.toLowerCase().includes(q) ||
            w.category.toLowerCase().includes(q) ||
            w.city.toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.registeredCount - a.registeredCount;
        if (sortBy === 'seats') return (b.capacity - b.registeredCount) - (a.capacity - a.registeredCount);
        return a.date.localeCompare(b.date);
      });
  }, [workshops, statusFilter, category, city, mode, onlyAvailable, dateFilter, search, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setCity('All');
    setMode('All');
    setStatusFilter('upcoming');
    setOnlyAvailable(false);
    setDateFilter('');
    setSortBy('soonest');
  };

  return (
    <AppShell searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-headline-lg text-on-surface">Discover workshops</h1>
            <p className="font-body text-body-lg text-on-surface-muted mt-1">
              Find hands-on skill-building sessions across India and online.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {['upcoming', 'completed', 'all'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-4 py-2 font-label text-label-lg capitalize transition-colors ${
                  statusFilter === tab
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface border border-outline-variant text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Filters Bar */}
        <div className="rounded-2xl bg-surface border border-outline-variant p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            >
              <option value="All">All Categories</option>
              {WORKSHOP_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter by city"
              className="rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            >
              <option value="All">All Cities</option>
              {CITIES.map((c) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              aria-label="Filter by learning mode"
              className="rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            >
              <option value="All">All Modes</option>
              <option value="In-person">In-person</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter from date"
              className="rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort workshops"
              className="rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            >
              <option value="soonest">Sort: Soonest Date</option>
              <option value="popular">Sort: Most Popular</option>
              <option value="seats">Sort: Most Seats Open</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer font-body text-body-md text-on-surface">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded border-outline text-primary focus:ring-primary"
              />
              Show only workshops with available seats
            </label>

            <div className="flex items-center gap-3">
              <span className="font-label text-label-sm text-on-surface-muted">
                Showing {filtered.length} workshop{filtered.length === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="font-label text-label-sm text-primary hover:underline"
              >
                Reset filters
              </button>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-outline-variant p-12 text-center space-y-3">
            <Icon name="search_off" weight="duotone" className="text-display-lg text-primary" />
            <h2 className="font-headline text-title-lg text-on-surface">No workshops match your filters</h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Try clearing a city or category filter to discover more sessions.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((ws) => (
              <WorkshopCard key={ws.id} workshop={ws} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
