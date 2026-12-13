import React, { useMemo, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import AppShell from '../../components/navigation/AppShell';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import WorkshopFormModal from '../../components/forms/WorkshopFormModal';
import { AnimatedCounter, PageTransition } from '../../components/common/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';

const CHART_COLORS = ['#7651D5', '#BFA6F6', '#1B6B4A', '#6098F0', '#F08AB8', '#E5A93C'];

export default function AdminDashboardPage() {
  const {
    workshops,
    registrations,
    announcements,
    allUsers,
    loadingData,
    createWorkshop,
    updateWorkshop,
    deleteWorkshop,
    togglePublishWorkshop,
    markAttendance,
    assignUserRole,
    publishPlatformAnnouncement,
    removePlatformAnnouncement,
    seedWorkshops,
  } = useApp();
  const { showToast } = useToast();
  const location = useLocation();

  const activeSection = location.pathname.includes('/workshops')
    ? 'workshops'
    : location.pathname.includes('/attendance')
    ? 'attendance'
    : location.pathname.includes('/cities')
    ? 'cities'
    : location.pathname.includes('/users')
    ? 'users'
    : location.pathname.includes('/announcements')
    ? 'announcements'
    : 'overview';

  const [createOpen, setCreateOpen] = useState(false);
  const [editingWs, setEditingWs] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [publishingAnn, setPublishingAnn] = useState(false);

  // Attendance & Registration management state
  const [selectedWsId, setSelectedWsId] = useState('');
  const [rosterSearch, setRosterSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('all');

  useEffect(() => {
    if (!selectedWsId && workshops.length > 0) {
      setSelectedWsId(workshops[0].id);
    }
  }, [workshops, selectedWsId]);

  const totalRegistrations = workshops.reduce((s, w) => s + (w.registeredCount || 0), 0);
  const participantUsers = allUsers.filter(
    (u) => String(u.role).toUpperCase() === 'PARTICIPANT'
  ).length;
  const conductorUsers = allUsers.filter(
    (u) => String(u.role).toUpperCase() === 'CONDUCTOR'
  );
  const adminUsers = allUsers.filter(
    (u) => String(u.role).toUpperCase() === 'ADMIN'
  ).length;

  const markedRegs = registrations.filter((r) => r.attendance !== 'unmarked');
  const presentRegs = markedRegs.filter((r) => r.attendance === 'present');
  const attendanceRate =
    markedRegs.length > 0 ? Math.round((presentRegs.length / markedRegs.length) * 100) : 0;

  const cityData = useMemo(() => {
    const map = {};
    workshops.forEach((w) => {
      if (!map[w.city]) map[w.city] = { city: w.city, Workshops: 0, Participants: 0 };
      map[w.city].Workshops += 1;
      map[w.city].Participants += w.registeredCount || 0;
    });
    return Object.values(map).sort((a, b) => b.Participants - a.Participants);
  }, [workshops]);

  const categoryData = useMemo(() => {
    const map = {};
    workshops.forEach((w) => {
      map[w.category] = (map[w.category] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [workshops]);

  const trendData = useMemo(() => {
    const confirmed = registrations.filter((r) => r.status !== 'cancelled').length;
    const present = presentRegs.length;
    return [
      { stage: 'Published', Count: workshops.filter((w) => w.published).length },
      { stage: 'Registrations', Count: confirmed },
      { stage: 'Present', Count: present },
    ];
  }, [workshops, registrations, presentRegs.length]);

  const roster = useMemo(() => {
    return registrations
      .filter((r) => r.workshopId === selectedWsId && r.status !== 'cancelled')
      .filter((r) => {
        if (attendanceFilter !== 'all' && r.attendance !== attendanceFilter) return false;
        if (rosterSearch.trim()) {
          const q = rosterSearch.toLowerCase();
          return (
            (r.userName || '').toLowerCase().includes(q) ||
            (r.userEmail || '').toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [registrations, selectedWsId, attendanceFilter, rosterSearch]);

  const rosterStats = useMemo(() => {
    const all = registrations.filter(
      (r) => r.workshopId === selectedWsId && r.status !== 'cancelled'
    );
    return {
      total: all.length,
      present: all.filter((r) => r.attendance === 'present').length,
      absent: all.filter((r) => r.attendance === 'absent').length,
      unmarked: all.filter((r) => r.attendance === 'unmarked').length,
    };
  }, [registrations, selectedWsId]);

  const handleSeed = async () => {
    setSeeding(true);
    const res = await seedWorkshops();
    setSeeding(false);
    if (res.ok) {
      if (res.createdCount === 0 && res.updatedCount === 0) {
        showToast(
          `All ${res.skippedCount} demo workshops already exist in Firestore (no duplicates created).`,
          'info'
        );
      } else if (res.createdCount === 0) {
        showToast(
          `All ${res.skippedCount} demo workshops already exist; updated ${res.updatedCount} with demo prices or new dates.`,
          'success'
        );
      } else {
        const updated = res.updatedCount > 0 ? ` Updated ${res.updatedCount} existing ones.` : '';
        showToast(
          `Seeded ${res.createdCount} demo workshops into Firestore (${res.skippedCount} skipped).${updated}`,
          'success'
        );
      }
    } else {
      showToast(res.error || 'Failed to seed workshops.', 'error');
    }
  };

  const handleAttendanceChange = async (regDocId, status) => {
    const res = await markAttendance(regDocId, status);
    if (!res.ok) {
      showToast(res.error, 'error');
    } else {
      showToast(`Attendance marked as ${status}`, 'success', 1800);
    }
  };

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-headline-lg text-on-surface">Admin Dashboard</h1>
            <p className="font-body text-body-lg text-on-surface-muted mt-1">
              Manage workshops, participant registrations, attendance, and live Firestore analytics.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 self-start">
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="rounded-full border border-outline-variant bg-surface px-4 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low disabled:opacity-50"
            >
              {seeding ? 'Seeding...' : 'Seed Sample Workshops'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingWs(null);
                setCreateOpen(true);
              }}
              className="rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary/90 inline-flex items-center gap-1.5 shadow-sm"
            >
              <Icon name="add" className="text-title-md" />
              Create Workshop
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        {activeSection === 'overview' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Total Workshops</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                <AnimatedCounter value={workshops.length} />
              </p>
            </div>
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Participants</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                <AnimatedCounter value={participantUsers} />
              </p>
            </div>
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Conductors</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                <AnimatedCounter value={conductorUsers.length} />
              </p>
            </div>
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Registrations</p>
              <p className="font-display text-headline-lg text-primary mt-1">
                <AnimatedCounter value={totalRegistrations} />
              </p>
            </div>
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Attendance ({adminUsers} Admins)</p>
              <p className="font-display text-headline-lg text-success mt-1">
                <AnimatedCounter value={attendanceRate} suffix="%" />
              </p>
            </div>
          </section>
        )}

        {/* Analytics Charts */}
        {(activeSection === 'overview' || activeSection === 'cities') && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
              <h2 className="font-headline text-headline-md text-on-surface">
                City-wise Workshop Statistics
              </h2>
              <div className="h-72 w-full">
                {cityData.length === 0 ? (
                  <div className="h-full flex items-center justify-center font-body text-body-md text-on-surface-muted">
                    Create or seed workshops to view city statistics.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7DFF2" />
                      <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#615C6B' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#615C6B' }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Participants" fill="#7651D5" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="Workshops" fill="#BFA6F6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
              <h2 className="font-headline text-headline-md text-on-surface">
                Category Distribution
              </h2>
              <div className="h-72 w-full">
                {categoryData.length === 0 ? (
                  <div className="h-full flex items-center justify-center font-body text-body-md text-on-surface-muted">
                    No category data yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        label
                      >
                        {categoryData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="lg:col-span-2 rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
              <h2 className="font-headline text-headline-md text-on-surface">
                Platform Funnel (Live Firestore)
              </h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7DFF2" />
                    <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#615C6B' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#615C6B' }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="Count"
                      stroke="#7651D5"
                      fill="#F3EDFF"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}

        {/* Workshop Management */}
        {(activeSection === 'overview' || activeSection === 'workshops') && (
          <section className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
            <h2 className="font-headline text-headline-md text-on-surface">Workshop Management</h2>
            {loadingData ? (
              <p className="font-body text-body-md text-on-surface-muted py-4">Loading workshops...</p>
            ) : workshops.length === 0 ? (
              <div className="rounded-xl bg-surface-container-low p-8 text-center space-y-3">
                <p className="font-title text-title-md text-on-surface">No workshops in Firestore yet</p>
                <p className="font-body text-body-md text-on-surface-muted">
                  Click "Create Workshop" or "Seed Sample Workshops" above to populate your database.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant font-label text-label-sm text-on-surface-muted">
                      <th className="py-3 pr-4">Workshop</th>
                      <th className="py-3 pr-4">City</th>
                      <th className="py-3 pr-4">Conductor</th>
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Seats</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant font-body text-body-md">
                    {workshops.map((w) => (
                      <tr key={w.id}>
                        <td className="py-3 pr-4 font-semibold text-on-surface">
                          <div className="flex items-center gap-2">
                            <span>{w.title}</span>
                            {w.isDemo && (
                              <span className="rounded-full bg-warm-cream border border-outline-variant px-2 py-0.5 font-mono text-label-sm text-on-warm-cream shrink-0 whitespace-nowrap">
                                DEMO DATA
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-on-surface-muted">{w.city}</td>
                        <td className="py-3 pr-4 text-on-surface-muted">
                          {w.conductorName || 'Unassigned'}
                        </td>
                        <td className="py-3 pr-4 text-on-surface-muted">{w.displayDate || w.date}</td>
                        <td className="py-3 pr-4 font-mono text-mono-sm">
                          {w.registeredCount || 0}/{w.capacity}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                              w.published
                                ? 'bg-mint-green text-on-mint-green'
                                : 'bg-surface-container-high text-on-surface-muted'
                            }`}
                          >
                            {w.published ? 'Published' : 'Hidden'}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-3 whitespace-nowrap">
                          <Link
                            to={`/communities/${w.id}`}
                            className="font-label text-label-sm text-primary hover:underline"
                          >
                            Chat
                          </Link>
                          <button
                            type="button"
                            onClick={() => togglePublishWorkshop(w.id)}
                            className="font-label text-label-sm text-primary hover:underline"
                          >
                            {w.published ? 'Hide' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingWs(w);
                              setCreateOpen(true);
                            }}
                            className="font-label text-label-sm text-on-surface hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(w)}
                            className="font-label text-label-sm text-error hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Attendance & Roster Management */}
        {(activeSection === 'overview' || activeSection === 'attendance') && (
          <section className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Attendance & Registration Management
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Mark participants Present or Absent in Firestore.
                </p>
              </div>
              <select
                value={selectedWsId}
                onChange={(e) => setSelectedWsId(e.target.value)}
                aria-label="Select workshop for attendance"
                className="rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              >
                {workshops.map((w) => (
                  <option key={w.id} value={w.id}>{w.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-surface-container-low p-3 border border-outline-variant">
                <p className="font-label text-label-sm text-on-surface-muted">Registered</p>
                <p className="font-headline text-title-lg text-on-surface">{rosterStats.total}</p>
              </div>
              <div className="rounded-xl bg-mint-green/50 p-3 border border-success/20">
                <p className="font-label text-label-sm text-success">Present</p>
                <p className="font-headline text-title-lg text-success">{rosterStats.present}</p>
              </div>
              <div className="rounded-xl bg-error/10 p-3 border border-error/20">
                <p className="font-label text-label-sm text-error">Absent</p>
                <p className="font-headline text-title-lg text-error">{rosterStats.absent}</p>
              </div>
              <div className="rounded-xl bg-soft-lilac p-3 border border-outline-variant">
                <p className="font-label text-label-sm text-primary">Unmarked</p>
                <p className="font-headline text-title-lg text-primary">{rosterStats.unmarked}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="search"
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                placeholder="Search participant by name or email..."
                className="flex-1 rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 font-body text-body-md"
              />
              <select
                value={attendanceFilter}
                onChange={(e) => setAttendanceFilter(e.target.value)}
                className="rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 font-body text-body-md"
              >
                <option value="all">All Statuses</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="unmarked">Unmarked</option>
              </select>
            </div>

            <div className="divide-y divide-outline-variant border border-outline-variant rounded-xl overflow-hidden">
              {roster.length === 0 ? (
                <div className="p-8 text-center font-body text-body-md text-on-surface-muted">
                  No participants registered for this workshop yet.
                </div>
              ) : (
                roster.map((reg) => (
                  <div
                    key={reg.docId || reg.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface"
                  >
                    <div>
                      <p className="font-title text-title-md text-on-surface">{reg.userName}</p>
                      <p className="font-body text-label-sm text-on-surface-muted">
                        {reg.userEmail} · Pass <span className="font-mono">{reg.id}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {['present', 'absent', 'unmarked'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleAttendanceChange(reg.docId, st)}
                          className={`rounded-full px-3.5 py-1.5 font-label text-label-sm capitalize transition-colors ${
                            reg.attendance === st
                              ? st === 'present'
                                ? 'bg-success text-on-success'
                                : st === 'absent'
                                ? 'bg-error text-on-error'
                                : 'bg-primary text-on-primary'
                              : 'bg-surface-container-low text-on-surface-muted hover:bg-soft-lilac'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Announcements Management */}
        {(activeSection === 'overview' || activeSection === 'announcements') && (
          <section className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-5">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Platform Announcements
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Publish announcements to Cloud Firestore. All participants see these on their dashboard.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!annTitle.trim() || !annMessage.trim()) {
                  showToast('Please enter both title and message.', 'error');
                  return;
                }
                setPublishingAnn(true);
                const res = await publishPlatformAnnouncement({
                  title: annTitle,
                  message: annMessage,
                });
                setPublishingAnn(false);
                if (res.ok) {
                  setAnnTitle('');
                  setAnnMessage('');
                  showToast('Announcement published!', 'success');
                } else {
                  showToast(res.error, 'error');
                }
              }}
              className="rounded-xl bg-soft-lilac/50 border border-outline-variant p-4 space-y-3"
            >
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement title"
                className="w-full rounded-xl bg-surface border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
              <textarea
                rows={2}
                value={annMessage}
                onChange={(e) => setAnnMessage(e.target.value)}
                placeholder="Write a message for all SkillConnect learners..."
                className="w-full rounded-xl bg-surface border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
              <button
                type="submit"
                disabled={publishingAnn}
                className="rounded-full bg-primary text-on-primary px-5 py-2 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50"
              >
                {publishingAnn ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </form>

            <div className="space-y-2.5">
              {announcements.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-muted">
                  No announcements published yet.
                </p>
              ) : (
                announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-xl bg-warm-cream border border-outline-variant p-4 flex items-start justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-title text-title-md text-on-warm-cream">{ann.title}</h3>
                      <p className="font-body text-body-md text-on-warm-cream mt-1">{ann.message}</p>
                      <p className="font-label text-label-sm text-on-surface-muted mt-1.5">
                        Posted by {ann.authorName || 'Admin'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await removePlatformAnnouncement(ann.id);
                        if (res.ok) showToast('Announcement deleted.', 'info');
                        else showToast(res.error, 'error');
                      }}
                      className="font-label text-label-sm text-error hover:underline shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Users & Conductors */}
        {(activeSection === 'overview' || activeSection === 'users') && (
          <section className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Users & Conductors ({allUsers.length})
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Promote participants to Conductors or revert Conductors back to Participant.
              </p>
            </div>
            {allUsers.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-muted">No users found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allUsers.map((u) => {
                  const upperRole = String(u.role || 'PARTICIPANT').toUpperCase();
                  return (
                    <div
                      key={u.id}
                      className="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar || '/assets/stitch/avatar_default.png'}
                          alt={u.name || u.fullName}
                          className="w-11 h-11 rounded-full object-cover border border-outline-variant"
                        />
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-on-surface truncate">
                            {u.name || u.fullName}
                          </p>
                          <p className="font-body text-label-sm text-on-surface-muted truncate">{u.email}</p>
                          <span className="inline-block mt-1 rounded-full bg-soft-lilac text-primary px-2.5 py-0.5 font-label text-label-sm">
                            {upperRole} · {u.city || 'Bengaluru'}
                          </span>
                        </div>
                      </div>

                      {upperRole !== 'ADMIN' && (
                        <div className="flex items-center gap-2 pt-2 border-t border-outline-variant">
                          <button
                            type="button"
                            onClick={async () => {
                              const nextRole = upperRole === 'CONDUCTOR' ? 'PARTICIPANT' : 'CONDUCTOR';
                              const res = await assignUserRole(u.id, nextRole);
                              if (res.ok) {
                                showToast(`Updated ${u.name || u.fullName} to ${nextRole}`, 'success');
                              } else {
                                showToast(res.error, 'error');
                              }
                            }}
                            className="w-full rounded-full bg-surface border border-outline-variant py-1.5 font-label text-label-sm text-primary hover:bg-soft-lilac transition-colors"
                          >
                            {upperRole === 'CONDUCTOR' ? 'Set as Participant' : 'Assign as Conductor'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      <WorkshopFormModal
        open={createOpen}
        initialData={editingWs}
        conductors={conductorUsers}
        onClose={() => {
          setCreateOpen(false);
          setEditingWs(null);
        }}
        onSubmit={async (data) => {
          if (editingWs) {
            const res = await updateWorkshop(editingWs.id, data);
            if (res.ok) showToast('Workshop updated in Firestore!', 'success');
            else showToast(res.error, 'error');
          } else {
            const res = await createWorkshop(data);
            if (res.ok) showToast('Workshop created in Firestore!', 'success');
            else showToast(res.error, 'error');
          }
          setCreateOpen(false);
          setEditingWs(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete workshop?"
        message={`Delete "${deleteTarget?.title}" from Firestore?`}
        confirmLabel="Delete"
        destructive
        onConfirm={async () => {
          const res = await deleteWorkshop(deleteTarget.id);
          setDeleteTarget(null);
          if (res.ok) showToast('Workshop removed.', 'info');
          else showToast(res.error, 'error');
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
