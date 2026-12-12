import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { AnimatedProgressBar, PageTransition } from '../../components/common/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function WorkshopDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    workshops,
    registrations,
    loadingData,
    registerForWorkshop,
    cancelRegistration,
    trackWorkshopView,
  } = useApp();
  const { showToast } = useToast();

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);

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
          <Link to="/discover" className="inline-block rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg">
            Back to Workshops
          </Link>
        </div>
      </AppShell>
    );
  }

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

  const handleRegister = async () => {
    setBusy(true);
    const res = await registerForWorkshop(workshop.id);
    setBusy(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`Registered! Pass ${res.registration.id} issued & community unlocked.`, 'success');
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
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
        >
          <span className="material-symbols-outlined text-title-md">arrow_back</span>
          Back to Workshops
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Main Content */}
          <div className="lg:col-span-2 space-y-6">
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
                  <h1 className="font-display text-display-lg-mobile sm:text-headline-lg text-on-surface">
                    {workshop.title}
                  </h1>
                  <p className="mt-3 font-body text-body-lg text-on-surface-muted leading-relaxed">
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
                          className="rounded-full bg-soft-lilac text-primary px-4 py-1.5 font-label text-label-lg"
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
                          <span className="material-symbols-outlined text-success text-title-md shrink-0 mt-0.5">
                            check_circle
                          </span>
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
                    className="w-14 h-14 rounded-full object-cover border border-outline-variant"
                  />
                  <div>
                    <p className="font-label text-label-sm text-on-surface-muted">Hosted by</p>
                    <h3 className="font-headline text-title-lg text-on-surface">{workshop.organizerName}</h3>
                    <p className="font-body text-body-md text-on-surface-muted">{workshop.organizerRole}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Registration & Community Sidebar */}
          <div className="space-y-5">
            <div className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-5 sticky top-24">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-body-md">
                  <span className="w-9 h-9 rounded-lg bg-soft-lilac text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md">calendar_today</span>
                  </span>
                  <div>
                    <p className="font-label text-label-lg text-on-surface">{workshop.displayDate || workshop.date}</p>
                    <p className="font-body text-label-sm text-on-surface-muted">
                      {workshop.startTime} – {workshop.endTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-body-md">
                  <span className="w-9 h-9 rounded-lg bg-soft-lilac text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md">location_on</span>
                  </span>
                  <div>
                    <p className="font-label text-label-lg text-on-surface">{workshop.city}</p>
                    <p className="font-body text-label-sm text-on-surface-muted">{workshop.venue}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 space-y-2">
                <div className="flex items-center justify-between">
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

              {userReg ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-mint-green/60 border border-success/20 p-4 space-y-1">
                    <div className="flex items-center gap-2 text-success font-label text-label-lg">
                      <span className="material-symbols-outlined text-title-md">verified</span>
                      Registration Confirmed
                    </div>
                    <p className="font-mono text-mono-sm text-on-mint-green">Pass ID: {userReg.id}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/communities/${workshop.id}`)}
                    className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-title-md">forum</span>
                    Open Workshop Community
                  </button>

                  {workshop.status === 'upcoming' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmCancel(true)}
                      className="w-full rounded-full border border-outline-variant bg-surface text-error py-2.5 font-label text-label-lg hover:bg-error/5 disabled:opacity-50 transition-colors"
                    >
                      Cancel Registration
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busy || seatsLeft === 0 || workshop.status === 'completed'}
                  onClick={handleRegister}
                  className="w-full rounded-full bg-primary text-on-primary py-3.5 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {busy
                    ? 'Confirming seat...'
                    : workshop.status === 'completed'
                    ? 'Workshop Completed'
                    : seatsLeft === 0
                    ? 'Workshop Full'
                    : 'Register for Workshop'}
                </button>
              )}

              <div className="rounded-xl bg-soft-lilac/70 border border-outline-variant p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-title-md">
                    {userReg ? 'lock_open' : 'lock'}
                  </span>
                  <h3 className="font-headline text-title-md text-on-surface">Private Workshop Community</h3>
                </div>
                <p className="font-body text-label-sm text-on-surface-muted">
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
        message={`Cancelling your spot for "${workshop.title}" will free up your seat and remove your access to ${workshop.communityName}.`}
        confirmLabel={busy ? 'Cancelling...' : 'Yes, Cancel'}
        destructive
        onConfirm={handleCancelConfirmed}
        onCancel={() => setConfirmCancel(false)}
      />
    </AppShell>
  );
}
