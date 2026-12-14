import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import AppShell from '../../components/navigation/AppShell';
import WorkshopFormModal from '../../components/forms/WorkshopFormModal';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';

export default function OrganizerDashboardPage() {
  const { currentUser } = useAuth();
  const {
    workshops,
    registrations,
    loadingData,
    updateWorkshop,
    markAttendance,
    sendAnnouncement,
  } = useApp();
  const { showToast } = useToast();
  const location = useLocation();

  const activeSection = location.pathname.includes('/attendance')
    ? 'attendance'
    : location.pathname.includes('/workshops')
    ? 'workshops'
    : 'overview';

  const assignedWorkshops = useMemo(
    () =>
      currentUser?.role === 'admin'
        ? workshops
        : workshops.filter((w) => w.conductorId === currentUser?.uid),
    [workshops, currentUser]
  );

  const [editingWs, setEditingWs] = useState(null);
  const [selectedWsId, setSelectedWsId] = useState('');
  const [rosterSearch, setRosterSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('all');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [sendingAnn, setSendingAnn] = useState(false);

  useEffect(() => {
    if (!selectedWsId && assignedWorkshops.length > 0) {
      setSelectedWsId(assignedWorkshops[0].id);
    }
  }, [assignedWorkshops, selectedWsId]);

  const upcomingCount = assignedWorkshops.filter((w) => w.status === 'upcoming').length;
  const totalParticipants = assignedWorkshops.reduce((s, w) => s + (w.registeredCount || 0), 0);

  const assignedIds = useMemo(
    () => new Set(assignedWorkshops.map((w) => w.id)),
    [assignedWorkshops]
  );

  const myRegs = registrations.filter(
    (r) => assignedIds.has(r.workshopId) && r.status !== 'cancelled'
  );
  const markedRegs = myRegs.filter((r) => r.attendance !== 'unmarked');
  const presentRegs = markedRegs.filter((r) => r.attendance === 'present');
  const attendanceRate =
    markedRegs.length > 0 ? Math.round((presentRegs.length / markedRegs.length) * 100) : 0;

  const chartData = assignedWorkshops.map((w) => ({
    name: w.title.length > 18 ? w.title.slice(0, 18) + '…' : w.title,
    Registered: w.registeredCount || 0,
    Capacity: w.capacity,
  }));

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
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-lilac px-3 py-1 font-label text-label-sm text-primary mb-2">
            <Icon name="assignment_ind" className="text-body-md" />
            Conductor Workspace
          </span>
          <h1 className="font-display text-headline-lg text-on-surface">Conductor Dashboard</h1>
          <p className="font-body text-body-lg text-on-surface-muted mt-1">
            View workshops assigned to you, manage participant attendance, and update session details.
          </p>
        </div>

        {/* KPI Cards */}
        {activeSection === 'overview' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Assigned Workshops</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">
                {assignedWorkshops.length}
              </p>
              <p className="font-body text-label-sm text-primary mt-1">{upcomingCount} upcoming</p>
            </div>
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Registered Learners</p>
              <p className="font-display text-headline-lg text-on-surface mt-1">{totalParticipants}</p>
              <p className="font-body text-label-sm text-success mt-1">Across assigned sessions</p>
            </div>
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Attendance Rate</p>
              <p className="font-display text-headline-lg text-success mt-1">{attendanceRate}%</p>
              <p className="font-body text-label-sm text-on-surface-muted mt-1">
                {presentRegs.length} of {markedRegs.length} marked
              </p>
            </div>
            <div className="rounded-xl bg-surface border border-outline-variant p-5">
              <p className="font-label text-label-sm text-on-surface-muted">Workshop Chats</p>
              <p className="font-display text-headline-lg text-primary mt-1">
                {assignedWorkshops.length}
              </p>
              <p className="font-body text-label-sm text-on-surface-muted mt-1">Direct peer Q&A</p>
            </div>
          </section>
        )}

        {/* Capacity Chart */}
        {activeSection === 'overview' && chartData.length > 0 && (
          <section className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
            <h2 className="font-headline text-headline-md text-on-surface">
              Assigned Workshop Capacity
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7DFF2" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#615C6B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#615C6B' }} />
                  <Tooltip />
                  <Bar dataKey="Registered" fill="#7651D5" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="Capacity" fill="#BFA6F6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* Assigned Workshops */}
        {(activeSection === 'overview' || activeSection === 'workshops') && (
          <section className="space-y-4">
            <h2 className="font-headline text-headline-md text-on-surface">Assigned Workshops</h2>
            {loadingData ? (
              <div className="rounded-2xl bg-surface border border-outline-variant p-8 text-center font-body text-body-md text-on-surface-muted">
                Loading assigned workshops...
              </div>
            ) : assignedWorkshops.length === 0 ? (
              <div className="rounded-2xl bg-surface border border-outline-variant p-10 text-center space-y-2">
                <Icon name="event_busy" weight="duotone" className="text-display-lg text-primary" />
                <p className="font-headline text-title-lg text-on-surface">
                  No workshops assigned yet
                </p>
                <p className="font-body text-body-md text-on-surface-muted">
                  Ask an administrator to assign workshops to your conductor account.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignedWorkshops.map((ws) => (
                  <div
                    key={ws.id}
                    className="rounded-2xl bg-surface border border-outline-variant p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <img
                        src={ws.coverImage}
                        alt={ws.title}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 bg-soft-lilac"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-soft-lilac text-primary px-2.5 py-0.5 font-label text-label-sm">
                            {ws.category}
                          </span>
                          {ws.isDemo && (
                            <span className="rounded-full bg-warm-cream border border-outline-variant px-2.5 py-0.5 font-mono text-mono-sm text-on-warm-cream">
                              DEMO DATA
                            </span>
                          )}
                          <span className="font-mono text-mono-sm text-on-surface-muted">
                            {ws.registeredCount || 0}/{ws.capacity} seats
                          </span>
                        </div>
                        <h3 className="font-headline text-title-lg text-on-surface">{ws.title}</h3>
                        <p className="font-body text-body-md text-on-surface-muted">
                          {ws.displayDate || ws.date} · {ws.startTime} · {ws.city} ({ws.venue})
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/communities/${ws.id}`}
                        className="rounded-full bg-soft-lilac text-primary px-4 py-2 font-label text-label-sm hover:bg-surface-container-high"
                      >
                        Open Chat
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditingWs(ws)}
                        className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm hover:bg-surface-container-low"
                      >
                        Edit Session Info
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Attendance & Roster */}
        {(activeSection === 'overview' || activeSection === 'attendance') &&
          assignedWorkshops.length > 0 && (
            <section className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Attendance & Roster Tracker
                  </h2>
                  <p className="font-body text-body-md text-on-surface-muted">
                    Mark Present or Absent for participants in your assigned workshops.
                  </p>
                </div>
                <select
                  value={selectedWsId}
                  onChange={(e) => setSelectedWsId(e.target.value)}
                  aria-label="Select workshop for attendance"
                  className="rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
                >
                  {assignedWorkshops.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title}
                    </option>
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

        {/* Workshop-Specific Announcement (Conductor) */}
        {activeSection === 'overview' && assignedWorkshops.length > 0 && (
          <section className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Send Workshop Announcement
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Post and pin an update to the selected workshop's community chat.
              </p>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!selectedWsId || !annTitle.trim() || !annBody.trim()) {
                  showToast('Select a workshop and enter title and message.', 'error');
                  return;
                }
                setSendingAnn(true);
                const res = await sendAnnouncement(selectedWsId, annTitle, annBody);
                setSendingAnn(false);
                if (res.ok) {
                  setAnnTitle('');
                  setAnnBody('');
                  showToast('Announcement pinned in workshop chat!', 'success');
                } else {
                  showToast(res.error || 'Failed to post announcement.', 'error');
                }
              }}
              className="space-y-3 max-w-2xl"
            >
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement title"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
              <textarea
                rows={2}
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Share session prep or venue instructions..."
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
              <button
                type="submit"
                disabled={sendingAnn}
                className="rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50"
              >
                {sendingAnn ? 'Posting...' : 'Pin Announcement to Chat'}
              </button>
            </form>
          </section>
        )}
      </div>

      <WorkshopFormModal
        open={Boolean(editingWs)}
        initialData={editingWs}
        isConductorEdit
        onClose={() => setEditingWs(null)}
        onSubmit={async (data) => {
          const res = await updateWorkshop(editingWs.id, data);
          setEditingWs(null);
          if (res.ok) showToast('Workshop details updated!', 'success');
          else showToast(res.error || 'Update failed.', 'error');
        }}
      />
    </AppShell>
  );
}
