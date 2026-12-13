import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { CITIES } from '../../data/mockData';
import BrandMark from '../common/BrandMark';
import Icon from '../common/Icon';

const SEARCH_PLACEHOLDER = 'Search workshops, AI, Figma, or organizers...';
// The head of the same placeholder, shown when the field is too narrow for all of it.
const SEARCH_PLACEHOLDER_SHORT = 'Search workshops';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const focusRingInset =
  'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';

/** Uses the full placeholder when the field has room for it and its short head when not, so it never truncates. */
function useFittingPlaceholder(full, short) {
  const ref = useRef(null);
  const [placeholder, setPlaceholder] = useState(full);

  // Layout effect: measure before the first paint, so the long placeholder never flashes truncated.
  useLayoutEffect(() => {
    const input = ref.current;
    const ctx = document.createElement('canvas').getContext('2d');
    if (!input || !ctx) return undefined;
    let alive = true;
    const fit = () => {
      if (!alive) return;
      const cs = window.getComputedStyle(input);
      const room = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (room <= 0) return; // the field is hidden at this width
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      setPlaceholder(ctx.measureText(full).width + 2 <= room ? full : short);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(input);
    document.fonts?.ready.then(fit);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [full, short]);

  return [ref, placeholder];
}

function ShellSearch({ value, onChange, onSubmit }) {
  const [inputRef, placeholder] = useFittingPlaceholder(SEARCH_PLACEHOLDER, SEARCH_PLACEHOLDER_SHORT);
  return (
    <form role="search" onSubmit={onSubmit} className="w-full">
      <div className="relative flex items-center">
        <span className="absolute left-4 text-on-surface-muted pointer-events-none" aria-hidden="true">
          <Icon name="search" className="text-title-lg" />
        </span>
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={onChange}
          aria-label="Search workshops"
          placeholder={placeholder}
          className="w-full h-11 rounded-full bg-surface-container-low border border-outline-variant pl-11 pr-4 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
        />
      </div>
    </form>
  );
}

/**
 * The signed-in app frame: sidebar from 1024 px, top bar + bottom nav below it.
 * `fillHeight`: the page fills the space between the shell's bars instead of scrolling the
 * document (a chat, for example). <main> becomes a flex column; give the page's root `flex-1`.
 */
export default function AppShell({ children, searchQuery = '', onSearchChange, fillHeight = false }) {
  const { currentUser, logout, updateProfile } = useAuth();
  const { unreadCounts, registrations, workshops } = useApp();
  const cart = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const cityButtonRef = useRef(null);
  const cityMenuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const drawerCloseRef = useRef(null);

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
      { to: '/dashboard', label: 'Dashboard', short: 'Home', icon: 'home' },
      { to: '/discover', label: 'Discover Workshops', short: 'Discover', icon: 'explore' },
      { to: '/communities', label: 'My Communities', short: 'Chats', icon: 'forum', badge: totalUnread },
      { to: '/registrations', label: 'My Registrations', short: 'Passes', icon: 'confirmation_number' },
      { to: '/gallery', label: 'Workshop Photos', short: 'Photos', icon: 'photo_library' },
      { to: '/cities', label: 'Explore Cities', short: 'Cities', icon: 'location_city' },
      { to: '/profile', label: 'Profile', short: 'Profile', icon: 'person' },
    ],
    conductor: [
      { to: '/conductor', label: 'Conductor Home', short: 'Home', icon: 'dashboard', end: true },
      { to: '/conductor/workshops', label: 'Assigned Workshops', short: 'Workshops', icon: 'event' },
      { to: '/conductor/attendance', label: 'Attendance & Roster', short: 'Attendance', icon: 'fact_check' },
      { to: '/gallery', label: 'Workshop Photos', short: 'Photos', icon: 'photo_library' },
      { to: '/communities', label: 'Workshop Chats', short: 'Chats', icon: 'forum', badge: totalUnread },
    ],
    admin: [
      { to: '/admin', label: 'Platform Overview', short: 'Overview', icon: 'analytics', end: true },
      { to: '/admin/workshops', label: 'Workshop Management', short: 'Workshops', icon: 'event_note' },
      { to: '/admin/attendance', label: 'Attendance & Roster', short: 'Attendance', icon: 'fact_check' },
      { to: '/admin/cities', label: 'City Statistics', short: 'Cities', icon: 'location_city' },
      { to: '/admin/users', label: 'Users & Conductors', short: 'Users', icon: 'group' },
      { to: '/admin/announcements', label: 'Announcements', short: 'Notices', icon: 'campaign' },
      { to: '/gallery', label: 'Workshop Photos', short: 'Photos', icon: 'photo_library' },
      { to: '/communities', label: 'Workshop Chats', short: 'Chats', icon: 'forum', badge: totalUnread },
    ],
  };

  const navItems = navByRole[role] || navByRole.participant;
  const homeRoute = role === 'admin' ? '/admin' : role === 'conductor' ? '/conductor' : '/dashboard';
  const cityName = currentUser?.city || 'Bengaluru';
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

  const searchValue = onSearchChange ? searchQuery : localSearch;
  const handleSearchInput = (e) => {
    setLocalSearch(e.target.value);
    if (onSearchChange) onSearchChange(e.target.value);
  };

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
      cityButtonRef.current?.focus();
      showToast(`Preferred city updated to ${cityName}`, 'success');
    } catch {
      showToast('Failed to update city.', 'error');
    }
  };

  // City menu (menu-button pattern): focus the chosen city on open, arrows move, Escape closes.
  useEffect(() => {
    if (!cityMenuOpen) return;
    const menu = cityMenuRef.current;
    const target = menu?.querySelector('[aria-checked="true"]') || menu?.querySelector('[role="menuitemradio"]');
    target?.focus();
  }, [cityMenuOpen]);

  const handleCityMenuKeyDown = (e) => {
    const items = Array.from(cityMenuRef.current?.querySelectorAll('[role="menuitemradio"]') || []);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement);
    const moveTo = (index) => {
      e.preventDefault();
      items[(index + items.length) % items.length].focus();
    };
    if (e.key === 'ArrowDown') moveTo(i + 1);
    else if (e.key === 'ArrowUp') moveTo(i - 1);
    else if (e.key === 'Home') moveTo(0);
    else if (e.key === 'End') moveTo(items.length - 1);
    else if (e.key === 'Escape') {
      e.preventDefault();
      setCityMenuOpen(false);
      cityButtonRef.current?.focus();
    } else if (e.key === 'Tab') setCityMenuOpen(false);
  };

  const closeDrawer = () => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  // Phone/tablet drawer (modal dialog): focus moves to Close on open, Tab stays inside, Escape closes
  // and hands focus back to the menu button.
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    drawerCloseRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = Array.from(
        drawerRef.current?.querySelectorAll('a[href], button:not([disabled])') || []
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const inside = drawerRef.current?.contains(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of SkillConnect', 'info');
    navigate('/login');
  };

  return (
    <div
      className={`${fillHeight ? 'min-h-dvh' : 'min-h-screen'} flex bg-surface-container-low text-on-surface`}
    >
      {/* Persistent left navigation (1024 px and up). The column runs the full page height;
          its contents stick to the viewport. */}
      <aside className="hidden lg:block w-64 shrink-0 bg-surface border-r border-outline-variant">
        <div className="sticky top-0 h-screen flex flex-col justify-between gap-4 p-5">
          <div className="flex flex-col gap-7 min-h-0 overflow-y-auto">
            <Link to={homeRoute} className={`flex items-center gap-2 px-1 py-0.5 rounded-lg ${focusRing}`}>
              <BrandMark className="w-11 h-11 shrink-0 text-primary" />
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-on-surface leading-none">
                  SkillConnect
                </span>
                <span
                  className={`font-body text-label-sm mt-1 ${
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
                    `flex items-center justify-between rounded-full px-4 py-2.5 font-label text-label-lg transition-colors duration-state-change ${focusRingInset} ${
                      isActive
                        ? 'bg-soft-lilac text-primary'
                        : 'text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon name={item.icon} weight={isActive ? 'duotone' : 'regular'} className="text-title-lg" />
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

          {/* User card: the name gets the card's full width and wraps rather than truncating. */}
          <div className="shrink-0 rounded-xl bg-soft-lilac p-3.5">
            <div className="flex items-start justify-between gap-3">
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
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface-muted hover:text-error hover:bg-surface transition-colors duration-state-change ${focusRing}`}
              >
                <Icon name="logout" className="text-title-md" />
              </button>
            </div>
            <p className="mt-2.5 font-title text-title-md text-on-soft-lilac break-words">
              {currentUser?.fullName}
            </p>
            <p className="font-body text-label-sm text-on-surface-muted capitalize">
              {cityName} · {role}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-on-surface/40" onClick={closeDrawer} />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="relative w-72 max-w-[85vw] bg-surface h-full p-5 flex flex-col justify-between gap-4 z-10 shadow-xl"
          >
            <div className="space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BrandMark className="w-9 h-9 shrink-0 text-primary" />
                  <span className="font-headline text-title-lg text-on-surface leading-none">SkillConnect</span>
                </div>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={closeDrawer}
                  className={`inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-full hover:bg-soft-lilac ${focusRing}`}
                  aria-label="Close menu"
                >
                  <Icon name="close" className="text-title-lg" />
                </button>
              </div>
              <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-3 rounded-full px-4 py-3 font-label text-label-lg ${focusRingInset} ${
                        isActive ? 'bg-soft-lilac text-primary' : 'text-on-surface-muted'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <Icon name={item.icon} weight={isActive ? 'duotone' : 'regular'} className="text-title-lg" />
                          <span>{item.label}</span>
                        </span>
                        {item.badge > 0 && (
                          <span className="rounded-full bg-primary text-on-primary px-2 py-0.5 font-mono text-mono-sm tabular-nums">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className={`w-full shrink-0 rounded-full border border-outline-variant py-3 font-label text-label-lg text-error flex items-center justify-center gap-2 ${focusRing}`}
            >
              <Icon name="logout" className="text-title-md" />
              Log Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {/* Top bar. Below 1024 px it carries the menu button and the brand; below 768 px the
            search moves to its own full-width row underneath. */}
        <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
          <div className="flex items-center gap-2 md:gap-3 px-4 sm:px-6 lg:px-8 py-2 md:py-3">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-soft-lilac text-primary shrink-0 ${focusRing}`}
              aria-label="Open menu"
            >
              <Icon name="menu" className="text-title-lg" />
            </button>

            {/* With the cart link the bar needs 402 px, so below 410 px a participant sees only the mark;
                the word stays as the link's accessible name. */}
            <Link
              to={homeRoute}
              className={`lg:hidden flex items-center justify-center gap-1.5 min-h-11 min-w-11 shrink-0 rounded-lg ${focusRing}`}
            >
              <BrandMark className="w-8 h-8 shrink-0 text-primary" />
              <span
                className={`font-headline text-title-lg text-on-surface leading-none ${
                  cart.enabled ? 'sr-only min-[410px]:not-sr-only' : ''
                }`}
              >
                SkillConnect
              </span>
            </Link>

            <div className="hidden md:block flex-1 min-w-0 max-w-xl">
              <ShellSearch value={searchValue} onChange={handleSearchInput} onSubmit={handleSearchSubmit} />
            </div>

            <div className="ml-auto flex items-center gap-2 shrink-0">
              {/* City Selector */}
              <div className="relative">
                <button
                  ref={cityButtonRef}
                  type="button"
                  onClick={() => {
                    setCityMenuOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  aria-label={`Change city, currently ${cityName}`}
                  aria-haspopup="menu"
                  aria-expanded={cityMenuOpen}
                  aria-controls={cityMenuOpen ? 'shell-city-menu' : undefined}
                  className={`inline-flex items-center justify-center gap-1.5 h-11 min-w-11 rounded-full bg-soft-lilac text-on-soft-lilac sm:pl-3.5 sm:pr-3 font-label text-label-lg hover:bg-surface-container-high transition-colors duration-state-change ${focusRing}`}
                >
                  <Icon name="location_on" className="text-title-md text-primary" />
                  <span className="hidden sm:inline">{cityName}</span>
                  <Icon name="expand_more" className="hidden sm:block text-body-md text-on-surface-muted" />
                </button>

                {cityMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl bg-surface border border-outline-variant shadow-xl p-2 z-40">
                    <p
                      id="shell-city-menu-label"
                      className="px-3 py-1.5 font-label text-label-sm text-on-surface-muted"
                    >
                      Select Preferred City
                    </p>
                    <div
                      id="shell-city-menu"
                      ref={cityMenuRef}
                      role="menu"
                      aria-labelledby="shell-city-menu-label"
                      onKeyDown={handleCityMenuKeyDown}
                      className="max-h-64 overflow-y-auto"
                    >
                      {CITIES.map((c) => {
                        const chosen = currentUser?.city === c.name;
                        return (
                          <button
                            key={c.name}
                            type="button"
                            role="menuitemradio"
                            aria-checked={chosen}
                            tabIndex={-1}
                            onClick={() => handleCitySelect(c.name)}
                            className={`w-full text-left px-3 py-2.5 rounded-lg font-body text-body-md flex items-center justify-between ${focusRingInset} ${
                              chosen
                                ? 'bg-soft-lilac text-primary font-semibold'
                                : 'hover:bg-surface-container-low focus:bg-surface-container-low text-on-surface'
                            }`}
                          >
                            <span>{c.name}</span>
                            {chosen && <Icon name="check" className="text-body-md text-primary" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Cart (participants only): the count pill sits on the link's corner. */}
              {cart.enabled && (
                <NavLink
                  to="/cart"
                  aria-label={
                    cart.count === 0
                      ? 'Cart'
                      : `Cart, ${cart.count} ${cart.count === 1 ? 'workshop' : 'workshops'}`
                  }
                  className={({ isActive }) =>
                    `relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-soft-lilac border hover:bg-surface-container-high transition-colors duration-state-change ${focusRing} ${
                      isActive ? 'border-primary text-primary' : 'border-outline-variant text-on-soft-lilac'
                    }`
                  }
                >
                  <Icon name="shopping_cart" className="text-title-lg" />
                  {cart.count > 0 && (
                    <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary font-label text-label-sm leading-none tabular-nums ring-2 ring-surface">
                      {cart.count}
                    </span>
                  )}
                </NavLink>
              )}

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setCityMenuOpen(false);
                  }}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className={`relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-soft-lilac border border-outline-variant text-on-soft-lilac hover:bg-surface-container-high transition-colors duration-state-change ${focusRing}`}
                >
                  <Icon name="notifications" className="text-title-lg" />
                  {recentNotifications.length > 0 && (
                    <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-primary" />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-surface border border-outline-variant shadow-xl p-3 z-40">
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
          </div>
        </header>

        <div className="md:hidden px-4 sm:px-6 pt-4">
          <ShellSearch value={searchValue} onChange={handleSearchInput} onSubmit={handleSearchSubmit} />
        </div>

        <main className={`flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto ${fillHeight ? 'flex flex-col' : ''}`}>
          {children}
        </main>
      </div>

      {/* Phone and tablet bottom navigation (below 1024 px): the first five destinations, short labels. */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-outline-variant"
      >
        <ul className="mx-auto flex max-w-2xl items-stretch justify-around px-1 py-1">
          {navItems.slice(0, 5).map((item) => (
            <li key={item.to} className="flex flex-1 min-w-0">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-1 min-w-16 min-h-[3.25rem] flex-col items-center justify-center gap-0.5 rounded-xl py-1 font-label text-label-sm transition-colors duration-state-change ${focusRingInset} ${
                    isActive ? 'text-primary' : 'text-on-surface-muted hover:text-on-surface'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`relative flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-state-change ${
                        isActive ? 'bg-soft-lilac' : ''
                      }`}
                    >
                      <Icon name={item.icon} weight={isActive ? 'duotone' : 'regular'} className="text-title-lg" />
                      {item.badge > 0 && (
                        <span className="absolute -top-1 left-1/2 ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-mono-sm leading-none tabular-nums text-on-primary ring-2 ring-surface">
                          {item.badge}
                        </span>
                      )}
                    </span>
                    <span className="block max-w-full overflow-hidden whitespace-nowrap">{item.short}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
