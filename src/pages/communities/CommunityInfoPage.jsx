import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { subscribeCommunityAnnouncements } from '../../services/communityService';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';

export default function CommunityInfoPage() {
  const { workshopId } = useParams();
  const { currentUser } = useAuth();
  const { workshops, registrations, sendAnnouncement } = useApp();
  const { showToast } = useToast();

  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [groupAnnouncements, setGroupAnnouncements] = useState([]);

  const workshop = workshops.find((w) => w.id === workshopId);

  useEffect(() => {
    if (!workshopId) return () => {};
    const unsub = subscribeCommunityAnnouncements(
      workshopId,
      setGroupAnnouncements,
      (err) => console.error('Announcements listener error:', err)
    );
    return () => unsub();
  }, [workshopId]);

  if (!workshop) {
    return (
      <AppShell>
        <div className="rounded-2xl bg-surface border border-outline-variant p-10 text-center">
          <p className="font-headline text-title-lg">Community not found.</p>
          <Link to="/communities" className="text-primary font-label mt-3 inline-block">
            Back to Communities
          </Link>
        </div>
      </AppShell>
    );
  }

  const members = registrations.filter(
    (r) => r.workshopId === workshop.id && r.status !== 'cancelled'
  );
  const isAdmin = currentUser?.role === 'admin';

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) {
      showToast('Please provide both a title and message.', 'error');
      return;
    }
    const res = await sendAnnouncement(workshop.id, annTitle, annBody);
    if (res.ok) {
      setAnnTitle('');
      setAnnBody('');
      showToast('Announcement posted and pinned in group chat!', 'success');
    } else {
      showToast(res.error || 'Failed to post announcement.', 'error');
    }
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          to={`/communities/${workshop.id}`}
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
        >
          <Icon name="arrow_back" className="text-title-md" />
          Back to Chat
        </Link>

        {/* Community Header */}
        <div className="rounded-2xl bg-surface border border-outline-variant overflow-hidden">
          <div className="h-40 w-full bg-soft-lilac relative">
            <img
              src={workshop.coverImage}
              alt={workshop.communityName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="rounded-full bg-soft-lilac text-primary px-3 py-0.5 font-label text-label-sm">
                {workshop.category}
              </span>
              <h1 className="font-headline text-headline-md text-on-surface mt-2">
                {workshop.communityName}
              </h1>
              <p className="font-body text-body-md text-on-surface-muted mt-1">
                Linked Workshop: {workshop.title} · {workshop.displayDate || workshop.date} ({workshop.city})
              </p>
            </div>
            <Link
              to={`/workshops/${workshop.id}`}
              className="rounded-full border border-outline-variant px-5 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low shrink-0 self-start"
            >
              View Workshop Details
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-3">
              <h2 className="font-headline text-title-lg text-on-surface">Organizer</h2>
              <div className="flex items-center gap-4">
                <img
                  src={workshop.organizerAvatar || '/assets/stitch/avatar_default.png'}
                  alt={workshop.organizerName}
                  className="w-14 h-14 rounded-full object-cover border border-outline-variant"
                />
                <div>
                  <h3 className="font-title text-title-md text-on-surface">{workshop.organizerName}</h3>
                  <p className="font-body text-body-md text-on-surface-muted">{workshop.organizerRole}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
              <h2 className="font-headline text-title-lg text-on-surface">Group Announcements</h2>

              {isAdmin && (
                <form onSubmit={handlePostAnnouncement} className="rounded-xl bg-soft-lilac/60 p-4 space-y-3">
                  <p className="font-label text-label-sm text-primary">Post New Announcement</p>
                  <input
                    type="text"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Announcement title"
                    className="w-full rounded-xl bg-surface border border-outline-variant px-3.5 py-2 font-body text-body-md"
                  />
                  <textarea
                    rows={2}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="Share venue updates, prep links, or reminders..."
                    className="w-full rounded-xl bg-surface border border-outline-variant px-3.5 py-2 font-body text-body-md"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-primary text-on-primary px-5 py-2 font-label text-label-sm"
                  >
                    Post & Pin to Chat
                  </button>
                </form>
              )}

              {groupAnnouncements.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-muted">
                  No announcements yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {groupAnnouncements.map((ann) => (
                    <div key={ann.id} className="rounded-xl bg-warm-cream border border-outline-variant p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-title-md text-on-warm-cream">{ann.title}</h3>
                        <span className="font-label text-label-sm text-on-surface-muted">
                          {ann.createdAtLabel || 'Announcement'}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-warm-cream mt-1">{ann.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4">
            <h2 className="font-headline text-title-lg text-on-surface">
              Members ({workshop.registeredCount || 0})
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {members.map((m) => (
                <div key={m.docId || m.id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-soft-lilac text-primary flex items-center justify-center font-headline text-label-lg shrink-0">
                      {(m.userName || 'P')
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-body-md text-on-surface truncate">{m.userName}</p>
                      <p className="font-body text-label-sm text-on-surface-muted truncate">{m.userCity}</p>
                    </div>
                  </div>
                </div>
              ))}
              {members.length === 0 && (
                <p className="font-body text-body-md text-on-surface-muted">
                  Participant list is visible to admins or when members join.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
