import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, priceOf } from '../../utils/pricing';
import Icon from './Icon';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
// For the cover link, which sits on the card's clipped edge: the ring goes inside.
const focusRingInset =
  'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';

export default function WorkshopCard({ workshop }) {
  const { registrations } = useApp();
  const { currentUser } = useAuth();

  const href = `/workshops/${workshop.id}`;
  const regCount = workshop.registeredCount || 0;
  const seatsLeft = Math.max(0, workshop.capacity - regCount);
  const isFull = seatsLeft === 0;
  const price = priceOf(workshop);
  const userReg = currentUser
    ? registrations.find(
        (r) =>
          r.workshopId === workshop.id &&
          r.participantId === currentUser.uid &&
          r.status !== 'cancelled'
      )
    : null;

  const modeBadgeColor =
    workshop.learningMode === 'Online'
      ? 'bg-soft-blue text-on-soft-blue'
      : workshop.learningMode === 'Hybrid'
      ? 'bg-pastel-pink text-on-pastel-pink'
      : 'bg-mint-green text-on-mint-green';

  return (
    // Hover lifts the card 2 px and steps its shadow; under reduced motion only the shadow changes.
    <article className="group rounded-xl bg-surface border border-outline-variant overflow-hidden flex flex-col h-full transition-[transform,box-shadow,border-color] duration-surface-enter ease-surface-enter hover:border-primary/60 hover:shadow-lg motion-safe:hover:-translate-y-0.5">
      <Link to={href} className={`relative block h-44 w-full overflow-hidden bg-soft-lilac ${focusRingInset}`}>
        <img src={workshop.coverImage} alt={workshop.title} className="h-full w-full object-cover" />
        {/* One tag row that wraps, so a pill moves to the next line instead of sitting under another. */}
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start gap-1.5">
          <span className="rounded-full bg-surface/95 backdrop-blur-sm px-3 py-1 font-label text-label-sm text-on-surface shadow-sm">
            {workshop.category}
          </span>
          <span className={`rounded-full px-3 py-1 font-label text-label-sm shadow-sm ${modeBadgeColor}`}>
            {workshop.learningMode || 'In-person'}
          </span>
          {workshop.isDemo && (
            <span className="rounded-full bg-warm-cream/95 border border-outline-variant px-2.5 py-1 font-label text-label-sm text-on-warm-cream shadow-sm">
              DEMO DATA
            </span>
          )}
          {userReg ? (
            <span className="ml-auto rounded-full bg-success text-on-success px-3 py-1 font-label text-label-sm inline-flex items-center gap-1 shadow-sm">
              <Icon name="check_circle" className="text-body-md" aria-hidden="true" />
              {userReg.status === 'completed' ? 'Completed' : 'Registered'}
            </span>
          ) : (
            workshop.status === 'completed' && (
              <span className="ml-auto rounded-full bg-on-surface/85 text-surface px-3 py-1 font-label text-label-sm">
                Completed
              </span>
            )
          )}
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-label text-label-sm text-on-surface-muted">
            <Icon name="calendar_today" className="text-body-md text-primary shrink-0" aria-hidden="true" />
            <span>{workshop.displayDate || workshop.date} · {workshop.startTime}</span>
          </div>
          {/* The link's padding makes a one-line title a 44 px target; it also spaces the title. */}
          <h3 className="font-headline text-title-lg text-on-surface text-pretty">
            <Link
              to={href}
              className={`block py-2.5 break-words group-hover:text-primary transition-colors duration-state-change ${focusRing}`}
            >
              {workshop.title}
            </Link>
          </h3>
          <p className="font-body text-body-md text-on-surface-muted">{workshop.description}</p>
        </div>

        <div className="space-y-3 pt-3 border-t border-outline-variant">
          <div className="flex items-start gap-1.5 font-body text-body-md text-on-surface-muted">
            <Icon name="location_on" className="text-body-md text-primary shrink-0 mt-1" aria-hidden="true" />
            <span className="min-w-0 break-words">
              {workshop.city} · {workshop.venue}
            </span>
          </div>

          {/* Organizer and seats share a row while they fit; the seats pill wraps below when not. */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={workshop.organizerAvatar || '/assets/stitch/avatar_default.png'}
                alt=""
                className="w-7 h-7 rounded-full object-cover border border-outline-variant shrink-0"
              />
              <span className="min-w-0 break-words font-label text-label-sm text-on-surface">
                {workshop.organizerName}
              </span>
            </div>
            <span
              className={`font-mono text-mono-sm px-2.5 py-0.5 rounded-full shrink-0 ${
                isFull
                  ? 'bg-error/10 text-error'
                  : seatsLeft <= 5
                  ? 'bg-warm-cream text-on-warm-cream border border-outline-variant'
                  : 'bg-soft-lilac text-primary'
              }`}
            >
              {regCount}/{workshop.capacity} · {isFull ? 'Full' : `${seatsLeft} left`}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <span
              className={`shrink-0 pr-1 font-headline text-title-md ${price === 0 ? 'text-success' : 'text-on-surface'}`}
            >
              {formatPrice(price)}
            </span>
            <Link
              to={href}
              className={`flex-1 inline-flex items-center justify-center min-h-11 text-center rounded-full px-4 py-2 font-label text-label-lg transition-colors duration-state-change ${focusRing} ${
                userReg
                  ? 'bg-soft-lilac text-primary hover:bg-surface-container-high'
                  : 'bg-primary text-on-primary hover:bg-primary/90'
              }`}
            >
              {userReg ? 'View Details' : isFull ? 'View Session' : 'Explore & Register'}
            </Link>
            {userReg && (
              <Link
                to={`/communities/${workshop.id}`}
                className={`inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-full border border-outline-variant bg-surface text-primary hover:bg-soft-lilac transition-colors duration-state-change ${focusRing}`}
                title="Open Community Chat"
                aria-label="Open Community Chat"
              >
                <Icon name="forum" className="text-title-md" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
