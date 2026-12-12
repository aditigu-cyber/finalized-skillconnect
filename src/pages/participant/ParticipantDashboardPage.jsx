import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import WorkshopCard from '../../components/common/WorkshopCard';
import {
  AnimatedCounter,
  PageTransition,
  SkeletonCard,
} from '../../components/common/MotionPrimitives';
import Hero3DCanvas from '../../components/common/Hero3DCanvas';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import Icon from '../../components/common/Icon';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
// For rows inside a box that clips its overflow (the community chats list).
const focusRingInset =
  'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';

// A section header's text link: 44 px tall for touch, pulled back by its padding so the text
// still lines up with the content edge and the header row keeps its height.
const headerLink = `shrink-0 whitespace-nowrap inline-flex items-center min-h-11 -my-2 -mr-2 px-2 rounded-lg font-label text-label-lg text-primary hover:underline ${focusRing}`;

/** True while the media query matches; follows the viewport as it changes. */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function StatTile({ to, label, value, note, noteClass, icon, iconClass }) {
  return (
    <Link
      to={to}
      className={`rounded-xl bg-surface border border-outline-variant p-4 sm:p-5 flex flex-col gap-1 hover:border-lavender transition-colors duration-state-change ${focusRing}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-headline text-headline-lg text-on-surface tabular-nums">
          <AnimatedCounter value={value} />
        </p>
        <span className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl flex items-center justify-center ${iconClass}`}>
          <Icon name={icon} className="text-title-lg sm:text-headline-md" />
        </span>
      </div>
      <p className="font-label text-label-lg text-on-surface">{label}</p>
      <p className={`font-body text-label-sm ${noteClass}`}>{note}</p>
    </Link>
  );
}

export default function ParticipantDashboardPage() {
  const { currentUser } = useAuth();
  const { workshops, registrations, announcements, loadingData, dataError, unreadCounts, recentlyViewed } = useApp();
  // The 3D scene mounts only where it shows, so phones and tablets never start its WebGL loop.
  const showIllustration = useMediaQuery('(min-width: 1024px)');

  const userCity = currentUser?.city || 'Bengaluru';
  const userInterests = currentUser?.interests || [];

  const myRegs = registrations.filter(
    (r) => r.participantId === currentUser?.uid && r.status !== 'cancelled'
  );
  const myUpcomingRegs = myRegs.filter((r) => {
    const ws = workshops.find((w) => w.id === r.workshopId);
    return ws && ws.status === 'upcoming';
  });
  const myCompletedRegs = myRegs.filter((r) => {
    const ws = workshops.find((w) => w.id === r.workshopId);
    return ws && (ws.status === 'completed' || r.status === 'completed' || r.attendance === 'present');
  });
  const chatWorkshops = myRegs
    .map((r) => workshops.find((w) => w.id === r.workshopId))
    .filter(Boolean)
    .slice(0, 4);

  const attendedCount = myRegs.filter((r) => r.attendance === 'present').length;
  const certificatesCount = myCompletedRegs.length;

  const learningHours = myCompletedRegs.reduce((sum, r) => {
    const ws = workshops.find((w) => w.id === r.workshopId);
    return sum + (ws?.durationHours || 2);
  }, 0);

  const attendanceMarked = myRegs.filter((r) => r.attendance !== 'unmarked');
  const attendancePresent = attendanceMarked.filter((r) => r.attendance === 'present');
  // No rate until some attendance is marked: a new participant has no attendance to report.
  const attendanceRate =
    attendanceMarked.length > 0
      ? Math.round((attendancePresent.length / attendanceMarked.length) * 100)
      : null;

  const totalUnread = myRegs.reduce((sum, r) => sum + (unreadCounts[r.workshopId] || 0), 0);

  const recommended = workshops
    .filter((w) => w.published && w.status === 'upcoming')
    .filter((w) => !myRegs.some((r) => r.workshopId === w.id))
    .sort((a, b) => {
      const aScore =
        (a.city === userCity ? 2 : 0) + (userInterests.includes(a.category) ? 2 : 0);
      const bScore =
        (b.city === userCity ? 2 : 0) + (userInterests.includes(b.category) ? 2 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  const recentWorkshops = recentlyViewed
    .map((id) => workshops.find((w) => w.id === id))
    .filter(Boolean)
    .slice(0, 3);

  const nextWorkshop = myUpcomingRegs[0] && workshops.find((w) => w.id === myUpcomingRegs[0].workshopId);

  return (
    <AppShell>
      <PageTransition className="space-y-8">
        {dataError && (
          <div className="rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error">
            {dataError}
          </div>
        )}

        {/* Personalized Greeting + Discovery Banner */}
        <section className="rounded-2xl bg-soft-lilac border border-outline-variant p-6 sm:p-8 flex items-center justify-between gap-8">
          <div className="min-w-0 max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 font-label text-label-sm text-primary">
              <Icon name="waving_hand" className="text-body-md" />
              Welcome back, {currentUser?.fullName?.split(' ')[0]}
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              Ready to learn something new in {userCity}?
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted max-w-[60ch]">
              Explore upcoming hands-on workshops, connect with peers in your session chats, and track your attendance.
            </p>
            {userInterests.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {userInterests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-surface/90 border border-outline-variant px-3 py-0.5 font-label text-label-sm text-on-surface"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/discover"
                className={`rounded-full bg-primary text-on-primary px-6 py-3 min-h-11 font-label text-label-lg hover:bg-primary/90 transition-colors duration-state-change inline-flex items-center gap-2 shadow-sm ${focusRing}`}
              >
                <Icon name="explore" className="text-title-md" />
                Discover Workshops
              </Link>
              <Link
                to="/cities"
                className={`rounded-full bg-surface border border-outline-variant text-on-surface px-5 py-3 min-h-11 font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change inline-flex items-center gap-2 ${focusRing}`}
              >
                <Icon name="location_city" className="text-title-md text-primary" />
                Explore Cities
              </Link>
            </div>
          </div>
          {showIllustration && (
            <div className="w-44 h-36 xl:w-56 xl:h-44 shrink-0 rounded-2xl bg-surface/80 border border-outline-variant overflow-hidden shadow-sm">
              <Hero3DCanvas className="w-full h-full" />
            </div>
          )}
        </section>

        {/* 4 KPI Summary Cards: 2 x 2 below 1024 px, one row of four from 1024 px */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatTile
            to="/registrations"
            label="Upcoming Registered"
            value={myUpcomingRegs.length}
            note={nextWorkshop ? `Next: ${nextWorkshop.displayDate || ''}` : 'Browse upcoming sessions'}
            noteClass="text-primary"
            icon="event_upcoming"
            iconClass="bg-soft-lilac text-primary"
          />
          <StatTile
            to="/registrations"
            label="Workshops Attended"
            value={attendedCount}
            note={
              attendanceRate === null
                ? `${learningHours} hrs`
                : `${learningHours} hrs · ${attendanceRate}% attendance`
            }
            noteClass="text-success"
            icon="fact_check"
            iconClass="bg-mint-green text-success"
          />
          <StatTile
            to="/registrations"
            label="Certificates Collected"
            value={certificatesCount}
            note="View & download PDF"
            noteClass="text-primary"
            icon="workspace_premium"
            iconClass="bg-pastel-pink text-on-pastel-pink"
          />
          <StatTile
            to="/communities"
            label="Communities Joined"
            value={myRegs.length}
            note={totalUnread > 0 ? `${totalUnread} unread messages` : 'All caught up'}
            noteClass="text-primary"
            icon="forum"
            iconClass="bg-soft-blue text-on-soft-blue"
          />
        </section>

        {/* Upcoming Workshops + Community Chats: stacked below 1280 px, side by side from 1280 px */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-8 xl:gap-6">
          <div className="xl:col-span-2 min-w-0 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">Your upcoming workshops</h2>
              <Link to="/registrations" className={headerLink}>
                View all
              </Link>
            </div>

            {loadingData ? (
              <div className="rounded-xl bg-surface border border-outline-variant p-8 text-center font-body text-body-md text-on-surface-muted">
                Loading your workshops...
              </div>
            ) : myUpcomingRegs.length === 0 ? (
              <div className="rounded-xl bg-surface border border-outline-variant p-8 text-center space-y-3">
                <Icon name="event_available" weight="duotone" className="mx-auto text-display-lg-mobile text-primary" />
                <p className="font-title text-title-md text-on-surface">No upcoming workshops yet</p>
                <p className="font-body text-body-md text-on-surface-muted max-w-prose mx-auto">
                  Register for a session in {userCity} or online to unlock its workshop community!
                </p>
                <Link
                  to="/discover"
                  className={`inline-flex items-center min-h-11 rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary/90 transition-colors duration-state-change ${focusRing}`}
                >
                  Find a Workshop
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myUpcomingRegs.map((reg) => {
                  const ws = workshops.find((w) => w.id === reg.workshopId);
                  if (!ws) return null;
                  return (
                    <div
                      key={reg.docId || reg.id}
                      className="rounded-xl bg-surface border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:border-lavender transition-colors duration-state-change"
                    >
                      <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                        <img
                          src={ws.coverImage}
                          alt=""
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 bg-soft-lilac"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-soft-lilac text-primary px-2.5 py-0.5 font-label text-label-sm">
                              {ws.category}
                            </span>
                            <span className="rounded-full bg-mint-green text-on-mint-green px-2.5 py-0.5 font-label text-label-sm">
                              Registered
                            </span>
                            {reg.attendance !== 'unmarked' && (
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-label text-label-sm capitalize ${
                                  reg.attendance === 'present'
                                    ? 'bg-success text-on-success'
                                    : 'bg-error/10 text-error'
                                }`}
                              >
                                {reg.attendance}
                              </span>
                            )}
                          </div>
                          <Link
                            to={`/workshops/${ws.id}`}
                            className={`flex items-center min-h-11 rounded-lg font-headline text-title-lg text-on-surface hover:text-primary break-words ${focusRing}`}
                          >
                            {ws.title}
                          </Link>
                          <p className="font-body text-body-md text-on-surface-muted break-words">
                            {ws.displayDate || ws.date} · {ws.startTime} · {ws.venue}
                          </p>
                        </div>
                      </div>

                      <Link
                        to={`/communities/${ws.id}`}
                        className={`self-start sm:self-auto shrink-0 rounded-full bg-soft-lilac text-primary px-4 py-2 min-h-11 font-label text-label-lg hover:bg-surface-container-high transition-colors duration-state-change inline-flex items-center gap-1.5 ${focusRing}`}
                      >
                        <Icon name="forum" className="text-title-md" />
                        Open Chat
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">Community chats</h2>
              <Link to="/communities" className={headerLink}>
                All groups
              </Link>
            </div>

            <div className="rounded-xl bg-surface border border-outline-variant divide-y divide-outline-variant overflow-hidden">
              {loadingData ? (
                [0, 1].map((i) => (
                  <div key={i} className="p-4 flex items-start gap-3" aria-hidden="true">
                    <div className="w-11 h-11 rounded-xl bg-soft-lilac shrink-0" />
                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-4 w-3/4 rounded-full bg-surface-container-high" />
                      <div className="h-3 w-1/2 rounded-full bg-surface-container-low" />
                    </div>
                  </div>
                ))
              ) : chatWorkshops.length === 0 ? (
                <p className="p-6 text-center font-body text-body-md text-on-surface-muted">
                  Register for a workshop to join its community chat.
                </p>
              ) : (
                chatWorkshops.map((ws) => (
                  <Link
                    key={ws.id}
                    to={`/communities/${ws.id}`}
                    className={`p-4 flex items-start gap-3 hover:bg-surface-container-low transition-colors duration-state-change ${focusRingInset}`}
                  >
                    <img
                      src={ws.coverImage}
                      alt=""
                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-title text-title-md text-on-surface break-words">
                        {ws.communityName}
                      </h3>
                      <p className="font-body text-label-sm text-primary mt-0.5">
                        {ws.displayDate || ws.date} · {ws.registeredCount || 0} members
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Platform Announcements */}
        {announcements.length > 0 && (
          <section className="rounded-2xl bg-warm-cream border border-outline-variant p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Icon name="campaign" className="text-primary text-title-lg" />
              <h2 className="font-headline text-title-lg text-on-warm-cream">Announcements</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {announcements.slice(0, 4).map((ann) => (
                <div key={ann.id} className="rounded-xl bg-surface border border-outline-variant p-4">
                  <h3 className="font-title text-title-md text-on-surface">{ann.title}</h3>
                  <p className="font-body text-body-md text-on-surface-muted mt-1">{ann.message}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Workshops */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Recommended for you</h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Based on your interests and {userCity} preference
              </p>
            </div>
            <Link to="/discover" className={headerLink}>
              Explore all
            </Link>
          </div>
          {loadingData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : recommended.length === 0 ? (
            <div className="rounded-xl bg-surface border border-outline-variant p-8 text-center font-body text-body-md text-on-surface-muted">
              No workshops available yet. Check back soon!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {recommended.map((ws) => (
                <WorkshopCard key={ws.id} workshop={ws} />
              ))}
            </div>
          )}
        </section>

        {recentWorkshops.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-headline text-headline-md text-on-surface">Recently viewed</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {recentWorkshops.map((ws) => (
                <WorkshopCard key={ws.id} workshop={ws} />
              ))}
            </div>
          </section>
        )}
      </PageTransition>
    </AppShell>
  );
}
