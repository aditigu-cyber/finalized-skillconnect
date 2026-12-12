import React, { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CITIES } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';

// The search hint, longest first. Each shorter one is the head of the full hint, used only when the
// field is too narrow for a longer one, so the hint never clips (the shell search does the same).
const SEARCH_HINTS = [
  'Search Bengaluru, Hubballi, Dharwad, Pune...',
  'Search Bengaluru, Hubballi, Dharwad...',
  'Search Bengaluru, Hubballi...',
];

/** Picks the longest hint that fits the field's text box, re-measured when the field resizes. */
function useFittingHint(hints) {
  const ref = useRef(null);
  const [hint, setHint] = useState(hints[0]);

  // Layout effect: measure before the first paint, so a long hint never flashes clipped.
  useLayoutEffect(() => {
    const input = ref.current;
    const ctx = document.createElement('canvas').getContext('2d');
    if (!input || !ctx) return undefined;
    let alive = true;
    const fit = () => {
      if (!alive) return;
      const cs = window.getComputedStyle(input);
      const room = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (room <= 0) return;
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      setHint(hints.find((h) => ctx.measureText(h).width + 2 <= room) ?? hints[hints.length - 1]);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(input);
    document.fonts?.ready.then(fit);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [hints]);

  return [ref, hint];
}

// Phones show no scrollbar, so the list's foot must cut through a city: at least PEEK px of the
// first city that does not fit stays visible, and at least CUT px of it stays hidden. CUT is more
// than a card's bottom padding and border (17 px), so the cut slices its text, not just white space.
const PEEK = 40;
const CUT = 32;

/**
 * Height for the city list so that its foot falls part-way through a city, or null to fill the slot.
 * The slot's flex height is the most the list may use; when that would end in a gap between cities,
 * or show only a sliver or almost all of the next one, the list is shortened to cut a city instead.
 */
function usePeekingListHeight(slotRef, listRef, key) {
  const [height, setHeight] = useState(null);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const list = listRef.current;
    if (!slot || !list) return undefined;
    let alive = true;
    const fit = () => {
      if (!alive) return;
      const room = slot.clientHeight;
      const cards = [...list.querySelectorAll(':scope > button')];
      const next = cards.findIndex((c) => c.offsetTop + c.offsetHeight > room);
      if (next <= 0) {
        setHeight(null); // every city fits, or not even the first one does
        return;
      }
      const card = cards[next];
      const shown = room - card.offsetTop;
      if (shown >= PEEK && card.offsetHeight - shown >= CUT) setHeight(null);
      else if (shown >= PEEK) setHeight(card.offsetTop + card.offsetHeight - CUT);
      else {
        const prev = cards[next - 1];
        setHeight(prev.offsetTop + prev.offsetHeight - CUT);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(slot);
    document.fonts?.ready.then(fit);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [slotRef, listRef, key]);

  return height;
}

export default function SelectCityPage() {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState(currentUser?.city || 'Bengaluru');
  const [searchRef, searchHint] = useFittingHint(SEARCH_HINTS);
  const listSlotRef = useRef(null);
  const listRef = useRef(null);
  const listHeight = usePeekingListHeight(listSlotRef, listRef, query);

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
    // The page is one viewport tall (100dvh, at least 36rem) and the city list takes whatever height
    // is left, scrolling inside it, so "Continue" stays on screen on a phone.
    <div className="h-dvh min-h-[36rem] w-full bg-soft-lilac text-on-surface flex flex-col px-6 py-8">
      <div className="w-full max-w-lg mx-auto flex-1 min-h-0 flex flex-col gap-6">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-11 h-11 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            aria-label="Go back"
          >
            <Icon name="arrow_back" className="text-headline-md" />
          </button>
          <div className="flex items-center gap-1.5" role="img" aria-label="Onboarding step 4 of 6">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-6 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-outline" />
            <span className="w-2 h-2 rounded-full bg-outline" />
          </div>
          <span className="font-label text-label-sm text-primary">Step 4/6</span>
        </header>

        <section className="flex-1 min-h-0 flex flex-col gap-5">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">Where are you learning from?</h1>
            <p className="mt-1.5 font-body text-body-lg text-on-surface-muted">
              Select your city to discover nearby in-person workshops. You can switch cities anytime.
            </p>
          </div>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none">
              <Icon name="search" className="text-title-lg" />
            </span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search cities"
              placeholder={searchHint}
              className="w-full rounded-full bg-surface border border-outline-variant pl-11 pr-4 py-3 font-body text-body-md placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-lavender/40 focus:outline-none"
            />
          </div>

          {/* The slot takes the height left on screen; the list scrolls inside it, cut part-way through a
              city (usePeekingListHeight) so it visibly continues. Its foot softens to 30% opacity, never
              to nothing, so the cut city stays visible. The bottom padding (and the scroll padding, for
              keyboard focus) is as tall as the fade, so a city scrolled into view ends clear of it. The
              side padding keeps the selected city's ring inside the scroll box. */}
          <div ref={listSlotRef} className="relative flex-1 min-h-[7.5rem] -mx-1">
            <div
              ref={listRef}
              style={listHeight ? { bottom: 'auto', height: listHeight } : undefined}
              className="absolute inset-0 overflow-y-auto px-1 pt-1 pb-6 scroll-pb-6 space-y-2.5 [mask-image:linear-gradient(to_bottom,#000_calc(100%-1.5rem),rgb(0_0_0/0.3))]"
            >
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
                        <Icon name="location_city" className="text-headline-md" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-title text-title-md text-on-surface">
                          {city.name}, {city.state}
                        </h2>
                        <p className="font-body text-label-sm text-on-surface-muted">
                          {city.tag} · {city.learners} learners
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                        active ? 'bg-primary border-primary text-on-primary' : 'border-outline'
                      }`}
                    >
                      {active && <Icon name="check" className="text-body-md" />}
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
