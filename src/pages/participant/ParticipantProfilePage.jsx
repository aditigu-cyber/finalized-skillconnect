import React, { useState } from 'react';
import AppShell from '../../components/navigation/AppShell';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { CITIES, INTEREST_OPTIONS } from '../../data/mockData';

export default function ParticipantProfilePage() {
  const { currentUser, updateProfile } = useAuth();
  const { registrations, workshops } = useApp();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Bengaluru');
  const [organization, setOrganization] = useState(currentUser?.organization || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [interests, setInterests] = useState(currentUser?.interests || []);
  const [notifications, setNotifications] = useState(
    currentUser?.notifications || {
      workshopReminders: true,
      communityMessages: true,
      cityUpdates: true,
    }
  );

  const myRegs = registrations.filter(
    (r) => r.userId === currentUser?.id && r.status !== 'cancelled'
  );
  const completedCount = myRegs.filter((r) => {
    const ws = workshops.find((w) => w.id === r.workshopId);
    return ws?.status === 'completed' || r.status === 'completed';
  }).length;

  const toggleInterest = (id) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Full name cannot be empty.', 'error');
      return;
    }
    updateProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      city,
      organization: organization.trim(),
      bio: bio.trim(),
      interests,
      notifications,
    });
    showToast('Profile saved successfully!', 'success');
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header Card */}
        <div className="rounded-2xl bg-surface border border-outline-variant p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.avatar || '/assets/stitch/avatar_default.png'}
              alt={currentUser?.fullName}
              className="w-20 h-20 rounded-2xl object-cover border border-outline-variant bg-soft-lilac"
            />
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">{currentUser?.fullName}</h1>
              <p className="font-body text-body-md text-on-surface-muted">{currentUser?.email}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="rounded-full bg-soft-lilac text-primary px-3 py-0.5 font-label text-label-sm">
                  {currentUser?.city || 'Bengaluru'}
                </span>
                <span className="rounded-full bg-mint-green text-on-mint-green px-3 py-0.5 font-label text-label-sm capitalize">
                  {currentUser?.role || 'participant'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
            <div className="rounded-xl bg-surface-container-low px-1 sm:px-4 py-3 border border-outline-variant">
              <p className="font-display text-title-lg text-on-surface">{myRegs.length}</p>
              <p className="font-label text-label-sm text-on-surface-muted">Registered</p>
            </div>
            <div className="rounded-xl bg-surface-container-low px-1 sm:px-4 py-3 border border-outline-variant">
              <p className="font-display text-title-lg text-on-surface">{completedCount}</p>
              <p className="font-label text-label-sm text-on-surface-muted">Completed</p>
            </div>
            <div className="rounded-xl bg-surface-container-low px-1 sm:px-4 py-3 border border-outline-variant">
              <p className="font-display text-title-lg text-on-surface">{myRegs.length}</p>
              <p className="font-label text-label-sm text-on-surface-muted">Communities</p>
            </div>
          </div>
        </div>

        {/* Editable Profile Form */}
        <form onSubmit={handleSave} className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-6">
          <h2 className="font-headline text-title-lg text-on-surface">Personal Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1">Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1">Phone number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 00000"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1">Preferred Learning City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label text-label-lg text-on-surface mb-1">
                Community / Organization
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="College, company, or club"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-label-lg text-on-surface mb-1">Short Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
            />
          </div>

          <div className="pt-4 border-t border-outline-variant">
            <h2 className="font-headline text-title-lg text-on-surface mb-3">Skills & Interests</h2>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const active = interests.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleInterest(item.id)}
                    className={`rounded-full px-4 py-2 font-label text-label-sm border transition-colors ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-lavender'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant space-y-3">
            <h2 className="font-headline text-title-lg text-on-surface">Notification Preferences</h2>
            {[
              { key: 'workshopReminders', label: 'Upcoming workshop reminders' },
              { key: 'communityMessages', label: 'Workshop group chat announcements' },
              { key: 'cityUpdates', label: 'New workshops in my selected city' },
            ].map((pref) => (
              <label key={pref.key} className="flex items-center justify-between py-1 cursor-pointer">
                <span className="font-body text-body-md text-on-surface">{pref.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(notifications[pref.key])}
                  onChange={(e) =>
                    setNotifications((prev) => ({ ...prev, [pref.key]: e.target.checked }))
                  }
                  className="rounded border-outline text-primary focus:ring-primary"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-full bg-primary text-on-primary px-7 py-3 font-label text-label-lg hover:bg-primary/90 transition-colors"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
