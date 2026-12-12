import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { CITIES } from '../../data/mockData';

export default function AppShell({ children, searchQuery = '', onSearchChange }) {
  const { currentUser, logout, updateProfile } = useAuth();
  const { unreadCounts, registrations, workshops } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const role = currentUser?.role || 'participant';

  const totalUnread = Object.entries(unreadCounts).reduce((acc, [wsId, count]) => {
    const hasAccess =
      role === 'admin' ||
      (role === 'conductor' &&
        workshops.some((w) => w.id === wsId && w.conductorId === currentUser?.uid)) ||
      registrations.some(
        (r) =>
          r.workshopId === wsId &&
          r.participantId === currentUser?.uid &&
          r.status !== 'cancelled'
      );
    return hasAccess ? acc + count : acc;
  }, 0);

  const navByRole = {
    participant: [
      { to: '/dashboard', label: 'Dashboard', icon: 'home' },
      { to: '/discover', label: 'Discover Workshops', icon: 'explore' },
      { to: '/communities', label: 'My Communities', icon: 'forum', badge: totalUnread },
      { to: '/registrations', label: 'My Registrations', icon: 'confirmation_number' },
      { to: '/gallery', label: 'Workshop Photos', icon: 'photo_library' },
      { to: '/cities', label: 'Explore Cities', icon: 'location_city' },
      { to: '/profile', label: 'Profile', icon: 'person' },
    ],
    conductor: [
      { to: '/conductor', label: 'Conductor Home', icon: 'dashboard', end: true },
      { to: '/conductor/workshops', label: 'Assigned Workshops', icon: 'event' },
      { to: '/conductor/attendance', label: 'Attendance & Roster', icon: 'fact_check' },
      { to: '/gallery', label: 'Workshop Photos', icon: 'photo_library' },
      { to: '/communities', label: 'Workshop Chats', icon: 'forum', badge: totalUnread },
    ],
    admin: [
      { to: '/admin', label: 'Platform Overview', icon: 'analytics', end: true },
      { to: '/admin/workshops', label: 'Workshop Management', icon: 'event_note' },
      { to: '/admin/attendance', label: 'Attendance & Roster', icon: 'fact_check' },
      { to: '/admin/cities', label: 'City Statistics', icon: 'location_city' },
      { to: '/admin/users', label: 'Users & Conductors', icon: 'group' },
      { to: '/admin/announcements', label: 'Announcements', icon: 'campaign' },
      { to: '/gallery', label: 'Workshop Photos', icon: 'photo_library' },
      { to: '/communities', label: 'Workshop Chats', icon: 'forum', badge: totalUnread },
    ],
  };

  const navItems = navByRole[role] || navByRole.participant;
  const roleSubtitle =
    role === 'admin'
      ? 'Platform Admin'
      : role === 'conductor'
      ? 'Workshop Conductor'
      : 'Community Learning';

  const initials = (currentUser?.fullName || 'SC')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const recentNotifications = registrations
    .filter((r) => r.status !== 'cancelled')
    .slice(0, 4)
    .map((r) => {
      const ws = workshops.find((w) => w.id === r.workshopId);
      return {
        id: r.docId || r.id,
        message: `${r.userName} · ${ws ? ws.title : 'Workshop'} (${r.status})`,
        timestamp: r.id,
      };
    });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(localSearch);
    } else {
      navigate(`/discover?q=${encodeURIComponent(localSearch)}`);
    }
  };

  const handleCitySelect = async (cityName) => {
    try {
      await updateProfile({ city: cityName });
      setCityMenuOpen(false);
      showToast(`Preferred city updated to ${cityName}`, 'success');
    } catch {
      showToast('Failed to update city.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of SkillConnect', 'info');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-surface-container-low text-on-surface">
      {/* Persistent Left Navigation Rail (Desktop) */}
      <aside className="hidden lg:flex w-64 shrink-0 min-h-screen bg-surface border-r border-outline-variant flex-col justify-between p-5 sticky top-0 h-screen">
        <div className="flex flex-col gap-7 overflow-y-auto">
          <Link
            to={role === 'admin' ? '/admin' : role === 'conductor' ? '/conductor' : '/dashboard'}
            className="flex items-center gap-2.5 px-2"
          >
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                diversity_3
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-none">
                SkillConnect
              </span>
              <span
                className={`font-body text-label-sm mt-0.5 ${
                  role === 'admin' ? 'text-primary font-semibold' : 'text-on-surface-muted'
                }`}
              >
                {roleSubtitle}
              </span>
            </div>
          </Link>

          <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-full px-4 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
                    isActive
                      ? 'bg-soft-lilac text-primary'
                      : 'text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <span
                        className={`material-symbols-outlined text-title-lg ${
                          isActive ? 'material-symbols-filled' : ''
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-2 py-0.5 font-mono text-mono-sm tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Footer Card */}
        <div className="rounded-xl bg-soft-lilac p-3.5 flex items-center gap-3 mt-4">
          <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-title-md shrink-0 overflow-hidden">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-title text-title-md text-on-soft-lilac truncate">
              {currentUser?.fullName}
            </p>
            <p className="font-body text-label-sm text-on-surface-muted truncate capitalize">
              {currentUser?.city || 'Bengaluru'} · {role}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="p-1.5 rounded-full text-on-surface-muted hover:text-error hover:bg-surface transition-colors"
          >
            <span className="material-symbols-outlined text-title-md">logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-on-surface/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-surface h-full p-5 flex flex-col justify-between z-10 shadow-xl">
            <div className="space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg">diversity_3</span>
                  </div>
                  <span className="font-headline text-title-lg text-on-surface">SkillConnect</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-soft-lilac"
                  aria-label="Close menu"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <nav className="flex flex-col gap-1.5">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-full px-4 py-2.5 font-label text-label-lg ${
                        isActive ? 'bg-soft-lilac text-primary' : 'text-on-surface-muted'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-title-lg">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span className="rounded-full bg-primary text-on-primary px-2 py-0.5 font-mono text-mono-sm">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-full border border-outline-variant py-2.5 font-label text-label-lg text-error flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-title-md">logout</span>
              Log Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {/* Top Shell Header */}
        <header className="bg-surface border-b border-outline-variant px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3 sm:gap-6 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-soft-lilac text-primary shrink-0"
              aria-label="Open menu"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>

            <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl">
              <div className="relative flex items-center">
                <span
                  className="absolute left-4 text-on-surface-muted pointer-events-none"
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-title-lg">search</span>
                </span>
                <input
                  type="search"
                  value={onSearchChange ? searchQuery : localSearch}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder="Search workshops, AI, Figma, or organizers..."
                  className="w-full rounded-full bg-surface-container-low border border-outline-variant pl-11 pr-4 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
                />
              </div>
            </form>
          </div>

          <div className="flex items-center gap-2.5 relative">
            {/* City Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setCityMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-soft-lilac text-on-soft-lilac px-3.5 py-2 font-label text-label-lg hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  location_on
                </span>
                <span className="hidden sm:inline">{currentUser?.city || 'Bengaluru'}</span>
                <span className="material-symbols-outlined text-body-md text-on-surface-muted" aria-hidden="true">
                  expand_more
                </span>
              </button>

              {cityMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-surface border border-outline-variant shadow-xl p-2 z-40">
                  <p className="px-3 py-1.5 font-label text-label-sm text-on-surface-muted">
                    Select Preferred City
                  </p>
                  <div className="max-h-64 overflow-y-auto">
                    {CITIES.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => handleCitySelect(c.name)}
                        className={`w-full text-left px-3 py-2 rounded-lg font-body text-body-md flex items-center justify-between ${
                          currentUser?.city === c.name
                            ? 'bg-soft-lilac text-primary font-semibold'
                            : 'hover:bg-surface-container-low text-on-surface'
                        }`}
                      >
                        <span>{c.name}</span>
                        {currentUser?.city === c.name && (
                          <span className="material-symbols-outlined text-body-md text-primary">check</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setCityMenuOpen(false);
                }}
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-soft-lilac border border-outline-variant text-on-soft-lilac hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  notifications
                </span>
                {recentNotifications.length > 0 && (
                  <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-primary" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-surface border border-outline-variant shadow-xl p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-outline-variant">
                    <span className="font-headline text-title-md text-on-surface">Notifications</span>
                    <span className="font-label text-label-sm text-primary">Firestore Live</span>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {recentNotifications.length === 0 ? (
                      <p className="font-body text-body-md text-on-surface-muted p-2">
                        No recent activity yet.
                      </p>
                    ) : (
                      recentNotifications.map((act) => (
                        <div key={act.id} className="rounded-lg bg-surface-container-low p-2.5">
                          <p className="font-body text-body-md text-on-surface">{act.message}</p>
                          <p className="font-mono text-mono-sm text-on-surface-muted mt-0.5">
                            {act.timestamp}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-outline-variant px-2 py-1.5 flex items-center justify-around z-30"
      >
        {navItems.slice(0, 5).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl font-label text-[11px] ${
                isActive ? 'text-primary' : 'text-on-surface-muted'
              }`
            }
          >
            <span className="material-symbols-outlined text-title-lg">{item.icon}</span>
            <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            {item.badge > 0 && (
              <span className="absolute top-0.5 right-1.5 w-4 h-4 rounded-full bg-primary text-on-primary text-[10px] flex items-center justify-center font-mono">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
