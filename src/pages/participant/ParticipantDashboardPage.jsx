import React from 'react';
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

export default function ParticipantDashboardPage() {
  const { currentUser } = useAuth();
  const { workshops, registrations, announcements, loadingData, dataError, unreadCounts, recentlyViewed } = useApp();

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

  const attendedCount = myRegs.filter((r) => r.attendance === 'present').length;
  const certificatesCount = myCompletedRegs.length;

  const learningHours = myCompletedRegs.reduce((sum, r) => {
    const ws = workshops.find((w) => w.id === r.workshopId);
    return sum + (ws?.durationHours || 2);
  }, 0);

  const attendanceMarked = myRegs.filter((r) => r.attendance !== 'unmarked');
  const attendancePresent = attendanceMarked.filter((r) => r.attendance === 'present');
  const attendanceRate =
    attendanceMarked.length > 0
      ? Math.round((attendancePresent.length / attendanceMarked.length) * 100)
      : 100;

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

  return (
    <AppShell>
      <PageTransition className="space-y-8">
        {dataError && (
          <div className="rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error">
            {dataError}
          </div>
        )}

        {/* Personalized Greeting + Discovery Banner */}
        <section className="rounded-2xl bg-soft-lilac border border-outline-variant p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 font-label text-label-sm text-primary">
              <span className="material-symbols-outlined text-body-md">waving_hand</span>
              Welcome back, {currentUser?.fullName?.split(' ')[0]}
            </span>
            <h1 className="font-display text-display-lg-mobile sm:text-headline-lg text-on-surface">
              Ready to learn something new in {userCity}?
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              Explore upcoming hands-on workshops, connect with peers in your session chats, and track your attendance.
            </p>
            {userInterests.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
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
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
            <div className="hidden xl:block w-44 h-36 rounded-2xl bg-surface/80 border border-outline-variant overflow-hidden shadow-sm">
              <Hero3DCanvas className="w-full h-full" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/discover"
                className="rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2 shadow-sm"
              >
                <span className="material-symbols-outlined text-title-md">explore</span>
                Discover Workshops
              </Link>
              <Link
                to="/cities"
                className="rounded-full bg-surface border border-outline-variant text-on-surface px-5 py-3 font-label text-label-lg hover:bg-surface-container-low transition-colors inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-title-md text-primary">location_city</span>
                Explore Cities
              </Link>
            </div>
          </div>
        </section>

        {/* 4 KPI Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/registrations"
            className="rounded-xl bg-surface border border-outline-variant p-5 flex items-center justify-between hover:border-lavender transition-colors"
          >
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Upcoming Registered</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                <AnimatedCounter value={myUpcomingRegs.length} />
              </p>
              <p className="font-body text-label-sm text-primary mt-1">
                {myUpcomingRegs[0]
                  ? `Next: ${workshops.find((w) => w.id === myUpcomingRegs[0].workshopId)?.displayDate || ''}`
                  : 'Browse upcoming sessions'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-soft-lilac text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">event_upcoming</span>
            </div>
          </Link>

          <Link
            to="/registrations"
            className="rounded-xl bg-surface border border-outline-variant p-5 flex items-center justify-between hover:border-lavender transition-colors"
          >
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Workshops Attended</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                <AnimatedCounter value={attendedCount} />
              </p>
              <p className="font-body text-label-sm text-success mt-1">
                {learningHours} hrs · {attendanceRate}% attendance
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-mint-green text-success flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">fact_check</span>
            </div>
          </Link>

          <Link
            to="/registrations"
            className="rounded-xl bg-surface border border-outline-variant p-5 flex items-center justify-between hover:border-lavender transition-colors"
          >
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Certificates Collected</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                <AnimatedCounter value={certificatesCount} />
              </p>
              <p className="font-body text-label-sm text-primary mt-1">
                View & download PDF
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-pastel-pink text-on-pastel-pink flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">workspace_premium</span>
            </div>
          </Link>

          <Link
            to="/communities"
            className="rounded-xl bg-surface border border-outline-variant p-5 flex items-center justify-between hover:border-lavender transition-colors"
          >
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Communities Joined</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                <AnimatedCounter value={myRegs.length} />
              </p>
              <p className="font-body text-label-sm text-primary mt-1">
                {totalUnread > 0 ? `${totalUnread} unread messages` : 'All caught up'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-soft-blue text-on-soft-blue flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">forum</span>
            </div>
          </Link>
        </section>

        {/* Upcoming Workshops + Community Chats Split */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">Your upcoming workshops</h2>
              <Link to="/registrations" className="shrink-0 whitespace-nowrap font-label text-label-lg text-primary hover:underline">
                View all
              </Link>
            </div>

            {loadingData ? (
              <div className="rounded-xl bg-surface border border-outline-variant p-8 text-center font-body text-body-md text-on-surface-muted">
                Loading your workshops...
              </div>
            ) : myUpcomingRegs.length === 0 ? (
              <div className="rounded-xl bg-surface border border-outline-variant p-8 text-center space-y-3">
                <span className="material-symbols-outlined text-display-lg-mobile text-primary">event_available</span>
                <p className="font-title text-title-md text-on-surface">No upcoming workshops yet</p>
                <p className="font-body text-body-md text-on-surface-muted">
                  Register for a session in {userCity} or online to unlock its workshop community!
                </p>
                <Link
                  to="/discover"
                  className="inline-block rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg"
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
                      className="rounded-xl bg-surface border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-lavender transition-colors"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={ws.coverImage}
                          alt={ws.title}
                          className="w-20 h-20 rounded-xl object-cover shrink-0 bg-soft-lilac"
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
                            className="font-headline text-title-lg text-on-surface hover:text-primary block truncate"
                          >
                            {ws.title}
                          </Link>
                          <p className="font-body text-body-md text-on-surface-muted truncate">
                            {ws.displayDate || ws.date} · {ws.startTime} · {ws.venue}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          to={`/communities/${ws.id}`}
                          className="rounded-full bg-soft-lilac text-primary px-4 py-2 font-label text-label-lg hover:bg-surface-container-high transition-colors inline-flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-title-md">forum</span>
                          Open Chat
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">Community chats</h2>
              <Link to="/communities" className="shrink-0 whitespace-nowrap font-label text-label-lg text-primary hover:underline">
                All groups
              </Link>
            </div>

            <div className="rounded-xl bg-surface border border-outline-variant divide-y divide-outline-variant">
              {myRegs.slice(0, 4).map((reg) => {
                const ws = workshops.find((w) => w.id === reg.workshopId);
                if (!ws) return null;

                return (
                  <Link
                    key={ws.id}
                    to={`/communities/${ws.id}`}
                    className="p-4 flex items-start gap-3 hover:bg-surface-container-low transition-colors block"
                  >
                    <img
                      src={ws.coverImage}
                      alt={ws.communityName}
                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-title text-title-md text-on-surface truncate">
                        {ws.communityName}
                      </h3>
                      <p className="font-body text-label-sm text-primary truncate mt-0.5">
                        {ws.displayDate || ws.date} · {ws.registeredCount || 0} members
                      </p>
                    </div>
                  </Link>
                );
              })}
              {myRegs.length === 0 && (
                <div className="p-6 text-center font-body text-body-md text-on-surface-muted">
                  Register for a workshop to join its community chat.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Platform Announcements */}
        {announcements.length > 0 && (
          <section className="rounded-2xl bg-warm-cream border border-outline-variant p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-title-lg">campaign</span>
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
            <Link to="/discover" className="shrink-0 whitespace-nowrap font-label text-label-lg text-primary hover:underline">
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
