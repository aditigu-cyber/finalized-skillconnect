import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { AnimatedProgressBar, PageTransition } from '../../components/common/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice, priceOf } from '../../utils/pricing';
import { localToday } from '../../utils/dates';
import { BLOCKER_TEXT, registrationBlocker } from '../../utils/eligibility';
import Icon from '../../components/common/Icon';
import OrderLine from '../../components/orders/OrderLine';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export default function WorkshopDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    workshops,
    registrations,
    loadingData,
    cancelRegistration,
    trackWorkshopView,
  } = useApp();
  const { showToast } = useToast();
  const cart = useCart();

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  // Set by Add to cart, so the "In cart" link that replaces the button takes over its focus.
  const focusCartLink = useRef(false);

  const workshop = workshops.find((w) => w.id === id);

  useEffect(() => {
    if (workshop) {
      trackWorkshopView(workshop.id);
    }
  }, [workshop?.id, trackWorkshopView]);

  if (loadingData && !workshop) {
    return (
      <AppShell>
        <div className="rounded-2xl bg-surface border border-outline-variant p-12 text-center font-body text-body-md text-on-surface-muted">
          Loading workshop details...
        </div>
      </AppShell>
    );
  }

  if (!workshop) {
    return (
      <AppShell>
        <div className="rounded-2xl bg-surface border border-outline-variant p-12 text-center space-y-4">
          <h1 className="font-headline text-headline-md text-on-surface">Workshop not found</h1>
          <Link
            to="/discover"
            className={`inline-flex items-center justify-center min-h-11 rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg ${focusRing}`}
          >
            Back to Workshops
          </Link>
        </div>
      </AppShell>
    );
  }

  const price = priceOf(workshop);
  const seatsLeft = Math.max(0, workshop.capacity - (workshop.registeredCount || 0));
  const fillPercent = Math.min(
    100,
    Math.round(((workshop.registeredCount || 0) / workshop.capacity) * 100)
  );

  const userReg = currentUser
    ? registrations.find(
        (r) =>
          r.workshopId === workshop.id &&
          r.participantId === currentUser.uid &&
          r.status !== 'cancelled'
      )
    : null;

  // Only a participant without an active registration gets a cart action (conductors and admins get
  // none); a blocker replaces it with a disabled button that says why.
  const blocker =
    cart.enabled && !userReg
      ? registrationBlocker(workshop, { today: localToday(), userReg: null })
      : null;

  const handleAddToCart = () => {
    focusCartLink.current = true;
    cart.addToCart(workshop);
    showToast('Added to your cart.', 'success');
  };

  const handleCancelConfirmed = async () => {
    if (!userReg) return;
    setBusy(true);
    const res = await cancelRegistration(userReg.docId || userReg.workshopId);
    setBusy(false);
    setConfirmCancel(false);
    if (res.ok) {
      showToast('Registration cancelled. Seat restored & community access removed.', 'info');
    } else {
      showToast(res.error || 'Could not cancel.', 'error');
    }
  };

  return (
    <AppShell>
      <PageTransition className="space-y-6">
        <Link
          to="/discover"
          className={`inline-flex items-center gap-1.5 min-h-11 rounded-lg font-label text-label-lg text-primary hover:underline ${focusRing}`}
        >
          <Icon name="arrow_back" className="text-title-md" />
          Back to Workshops
        </Link>

        {/* From 1024 px the register panel gets a fixed 19rem column (its one-third share at 1280 px),
            so it is not squeezed to ~220 px beside the sidebar; thirds again from 1280 px. */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-3 gap-6">
          {/* Left Main Content */}
          <div className="min-w-0 xl:col-span-2 space-y-6">
            <div className="rounded-2xl bg-surface border border-outline-variant overflow-hidden">
              <div className="relative h-64 sm:h-80 w-full bg-soft-lilac">
                <img
                  src={workshop.coverImage}
                  alt={workshop.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-surface/95 px-3.5 py-1 font-label text-label-sm text-on-surface shadow-sm">
                    {workshop.category}
                  </span>
                  <span className="rounded-full bg-soft-lilac px-3.5 py-1 font-label text-label-sm text-primary shadow-sm">
                    {workshop.learningMode}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <h1 className="font-headline text-headline-lg text-on-surface text-balance break-words">
                    {workshop.title}
                  </h1>
                  {/* Measure capped so a line holds at most ~70 characters. */}
                  <p className="mt-3 max-w-[60ch] font-body text-body-lg text-on-surface-muted leading-relaxed">
                    {workshop.description}
                  </p>
                </div>

                {workshop.skillsCovered?.length > 0 && (
                  <div>
                    <h2 className="font-headline text-title-lg text-on-surface mb-3">Skills you'll learn</h2>
                    <div className="flex flex-wrap gap-2">
                      {workshop.skillsCovered.map((skill) => (
                        <span
                          key={skill}
                          className="max-w-full break-words rounded-full bg-soft-lilac text-primary px-4 py-1.5 font-label text-label-lg"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {workshop.learningOutcomes?.length > 0 && (
                  <div>
                    <h2 className="font-headline text-title-lg text-on-surface mb-3">Learning outcomes</h2>
                    <ul className="space-y-2.5">
                      {workshop.learningOutcomes.map((outcome, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 font-body text-body-md text-on-surface">
                          <Icon name="check_circle" className="text-success text-title-md shrink-0 mt-0.5" />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex items-center gap-4">
                  <img
                    src={workshop.organizerAvatar || '/assets/stitch/avatar_default.png'}
                    alt={workshop.organizerName}
                    className="w-14 h-14 rounded-full object-cover border border-outline-variant shrink-0"
                  />
                  <div className="min-w-0 break-words">
                    <p className="font-label text-label-sm text-on-surface-muted">Hosted by</p>
                    <h3 className="font-headline text-title-lg text-on-surface">{workshop.organizerName}</h3>
                    <p className="font-body text-body-md text-on-surface-muted">{workshop.organizerRole}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Registration & Community Sidebar: sticky below the top bar from 1024 px. Price and
              the register (or cancel) action come first: on a short laptop screen the stuck panel is
              taller than the space below the top bar, and only its foot may sit below the fold. */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-5">
              <div>
                <p className={`font-headline text-headline-md ${price === 0 ? 'text-success' : 'text-on-surface'}`}>
                  {formatPrice(price)}
                </p>
                {price > 0 && (
                  <p className="mt-1 font-body text-label-sm text-on-surface-muted">
                    Demo price: no real money is charged.
                  </p>
                )}
              </div>

              {userReg ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-mint-green/60 border border-success/20 p-4 space-y-1">
                    <div className="flex items-center gap-2 text-success font-label text-label-lg">
                      <Icon name="verified" className="text-title-md" />
                      Registration Confirmed
                    </div>
                    <p className="font-mono text-mono-sm text-on-mint-green break-words">Pass ID: {userReg.id}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/communities/${workshop.id}`)}
                    className={`w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 transition-colors duration-state-change flex items-center justify-center gap-2 ${focusRing}`}
                  >
                    <Icon name="forum" className="text-title-md" />
                    Open Workshop Community
                  </button>

                  {workshop.status === 'upcoming' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmCancel(true)}
                      className={`w-full min-h-11 rounded-full border border-outline-variant bg-surface text-error py-2.5 font-label text-label-lg hover:bg-error/5 disabled:opacity-50 transition-colors duration-state-change ${focusRing}`}
                    >
                      Cancel Registration
                    </button>
                  )}

                  <OrderLine reg={userReg} />
                </div>
              ) : !cart.enabled ? null : blocker ? (
                <button
                  type="button"
                  disabled
                  className="w-full rounded-full bg-surface-container-high text-on-surface-muted py-3.5 font-label text-label-lg cursor-not-allowed"
                >
                  {BLOCKER_TEXT[blocker]}
                </button>
              ) : cart.isInCart(workshop.id) ? (
                <Link
                  to="/cart"
                  ref={(el) => {
                    if (el && focusCartLink.current) {
                      focusCartLink.current = false;
                      el.focus();
                    }
                  }}
                  className={`w-full rounded-full bg-soft-lilac text-primary py-3.5 font-label text-label-lg hover:bg-surface-container-high transition-colors duration-state-change flex items-center justify-center gap-2 ${focusRing}`}
                >
                  <Icon name="check" className="text-title-md" />
                  In cart · View cart
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 transition-colors duration-state-change flex items-center justify-center gap-2 ${focusRing}`}
                >
                  <Icon name="shopping_cart" className="text-title-md" />
                  Add to cart
                </button>
              )}

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-body-md">
                  <span className="w-9 h-9 rounded-lg bg-soft-lilac text-primary flex items-center justify-center shrink-0">
                    <Icon name="calendar_today" className="text-title-md" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-on-surface">{workshop.displayDate || workshop.date}</p>
                    <p className="font-body text-label-sm text-on-surface-muted">
                      {workshop.startTime} – {workshop.endTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-body-md">
                  <span className="w-9 h-9 rounded-lg bg-soft-lilac text-primary flex items-center justify-center shrink-0">
                    <Icon name="location_on" className="text-title-md" />
                  </span>
                  <div className="min-w-0 break-words">
                    <p className="font-label text-label-lg text-on-surface">{workshop.city}</p>
                    <p className="font-body text-label-sm text-on-surface-muted">{workshop.venue}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="font-label text-label-sm text-on-surface-muted">Seat Availability</span>
                  <span className="font-mono text-mono-sm text-primary font-semibold">
                    {seatsLeft} of {workshop.capacity} left
                  </span>
                </div>
                <AnimatedProgressBar percent={fillPercent} />
                <p className="font-body text-label-sm text-on-surface-muted">
                  {workshop.registeredCount || 0} participants registered
                </p>
              </div>

              <div className="rounded-xl bg-soft-lilac/70 border border-outline-variant p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Icon name={userReg ? 'lock_open' : 'lock'} className="text-primary text-title-md" />
                  <h3 className="font-headline text-title-md text-on-surface">Private Workshop Community</h3>
                </div>
                <p className="font-body text-body-md text-on-surface-muted">
                  {userReg
                    ? `You have access to ${workshop.communityName} with ${workshop.registeredCount || 0} peers and ${workshop.organizerName}.`
                    : `Registering unlocks ${workshop.communityName} — connect with ${workshop.registeredCount || 0} participants and get organizer updates.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </PageTransition>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel registration?"
        message={`Cancelling your spot for "${workshop.title}" will free up your seat and remove your access to ${workshop.communityName}.${
          userReg?.pricePaid > 0
            ? ` Your ${formatPrice(userReg.pricePaid)} will be marked Refunded (demo). No real money moves.`
            : ''
        }`}
        confirmLabel={busy ? 'Cancelling...' : 'Yes, Cancel'}
        destructive
        onConfirm={handleCancelConfirmed}
        onCancel={() => setConfirmCancel(false)}
      />
    </AppShell>
  );
}
