import React, { useState, useEffect, useRef } from 'react';
import { CITIES, WORKSHOP_CATEGORIES } from '../../data/mockData';
import { isValidPrice, parsePriceInput } from '../../utils/pricing';
import Icon from '../common/Icon';

const PRICE_ERROR = 'Price must be a whole number of rupees from 0 to 99,999.';

export default function WorkshopFormModal({
  open,
  initialData,
  conductors = [],
  isConductorEdit = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Artificial Intelligence',
    coverImage:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
    date: '2027-01-20',
    startTime: '10:30 AM',
    endTime: '1:00 PM',
    city: 'Bengaluru',
    venue: '',
    learningMode: 'In-person',
    capacity: 30,
    price: 0,
    learningOutcomes: '',
    skillsCovered: '',
    registrationDeadline: '2027-01-19',
    communityName: '',
    conductorId: '',
    conductorName: '',
    published: true,
  });
  const [error, setError] = useState('');
  const [priceError, setPriceError] = useState('');
  const priceRef = useRef(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        category: initialData.category || 'AI & Machine Learning',
        coverImage: initialData.coverImage || '',
        date: initialData.date || '2027-01-20',
        startTime: initialData.startTime || '10:30 AM',
        endTime: initialData.endTime || '1:00 PM',
        city: initialData.city || 'Bengaluru',
        venue: initialData.venue || '',
        learningMode: initialData.learningMode || 'In-person',
        capacity: initialData.capacity || 30,
        price: initialData.price ?? 0,
        learningOutcomes: Array.isArray(initialData.learningOutcomes)
          ? initialData.learningOutcomes.join('\n')
          : initialData.learningOutcomes || '',
        skillsCovered: Array.isArray(initialData.skillsCovered)
          ? initialData.skillsCovered.join(', ')
          : initialData.skillsCovered || '',
        registrationDeadline: initialData.registrationDeadline || initialData.date || '2027-01-19',
        communityName: initialData.communityName || '',
        conductorId: initialData.conductorId || '',
        conductorName: initialData.conductorName || '',
        published: initialData.published ?? true,
      });
    } else {
      setForm({
        title: '',
        description: '',
        category: 'Artificial Intelligence',
        coverImage:
          'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
        date: '2027-01-20',
        startTime: '10:30 AM',
        endTime: '1:00 PM',
        city: 'Bengaluru',
        venue: '',
        learningMode: 'In-person',
        capacity: 30,
        price: 0,
        learningOutcomes: '',
        skillsCovered: '',
        registrationDeadline: '2027-01-19',
        communityName: '',
        conductorId: '',
        conductorName: '',
        published: true,
      });
    }
    setError('');
    setPriceError('');
  }, [initialData, open]);

  if (!open) return null;

  // Shown under the field, which takes focus so the message is in view in the scrolling modal.
  const showPriceError = () => {
    setPriceError(PRICE_ERROR);
    priceRef.current?.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.venue.trim() || !form.date) {
      setError('Please fill in Title, Description, Date, and Venue.');
      return;
    }
    if (Number(form.capacity) < 1) {
      setError('Maximum capacity must be at least 1.');
      return;
    }
    // An empty price field means free, and a typed "-0" is 0 (Firestore would store -0 as a double).
    const price = parsePriceInput(form.price);
    if (!isValidPrice(price)) {
      showPriceError();
      return;
    }
    onSubmit({
      ...form,
      price,
      capacity: Number(form.capacity),
      skillsCovered: form.skillsCovered
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      learningOutcomes: form.learningOutcomes
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-surface border border-outline-variant shadow-xl p-6 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
          <h2 className="font-headline text-headline-md text-on-surface">
            {initialData ? 'Edit Workshop' : 'Create New Workshop'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-soft-lilac flex items-center justify-center"
            aria-label="Close modal"
          >
            <Icon name="close" className="text-headline-md" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-error/10 border border-error/30 px-4 py-3 text-body-md text-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-label text-label-lg mb-1">Workshop Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Hands-on React & Tailwind Workshop"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-label-lg mb-1">Description *</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What will participants build and learn?"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              >
                {WORKSHOP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">Learning Mode</label>
              <select
                value={form.learningMode}
                onChange={(e) => setForm({ ...form, learningMode: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              >
                <option value="In-person">In-person</option>
                <option value="Online">Online</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">Registration Deadline</label>
              <input
                type="date"
                value={form.registrationDeadline}
                onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">Start Time</label>
              <input
                type="text"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                placeholder="10:30 AM"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">End Time</label>
              <input
                type="text"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                placeholder="1:00 PM"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              >
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label text-label-lg mb-1">Maximum Capacity *</label>
              <input
                type="number"
                min="1"
                max="500"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div>
              <label htmlFor="workshop-price" className="block font-label text-label-lg mb-1">
                Price (₹)
              </label>
              {/* The browser's own range and step check reports through onInvalid, so a bad price
                  shows this form's message instead of the browser's bubble. */}
              <input
                id="workshop-price"
                ref={priceRef}
                type="number"
                min="0"
                max="99999"
                step="1"
                inputMode="numeric"
                value={form.price}
                onChange={(e) => {
                  setForm({ ...form, price: e.target.value });
                  setPriceError('');
                }}
                onInvalid={(e) => {
                  e.preventDefault();
                  showPriceError();
                }}
                aria-invalid={priceError ? 'true' : undefined}
                aria-describedby={
                  priceError ? 'workshop-price-hint workshop-price-error' : 'workshop-price-hint'
                }
                className={`w-full rounded-xl bg-surface-container-low border px-4 py-2.5 font-body text-body-md ${
                  priceError ? 'border-error' : 'border-outline-variant'
                }`}
              />
              <p id="workshop-price-hint" className="mt-1 font-body text-label-sm text-on-surface-muted">
                Whole rupees. 0 means free.
              </p>
              {priceError && (
                <p id="workshop-price-error" role="alert" className="mt-1 font-label text-label-sm text-error">
                  {priceError}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-label-lg mb-1">Venue / Meeting Link *</label>
              <input
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="e.g. 91springboard, Indiranagar or Zoom"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-label-lg mb-1">Cover Image URL</label>
              <input
                type="url"
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-label-lg mb-1">
                Community Group Name
              </label>
              <input
                type="text"
                value={form.communityName}
                onChange={(e) => setForm({ ...form, communityName: e.target.value })}
                placeholder="Defaults to <Workshop Title> Community"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-label-lg mb-1">
                Skills Covered (comma-separated)
              </label>
              <input
                type="text"
                value={form.skillsCovered}
                onChange={(e) => setForm({ ...form, skillsCovered: e.target.value })}
                placeholder="React, Tailwind CSS, State Management"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-label-lg mb-1">
                Learning Outcomes (one per line)
              </label>
              <textarea
                rows={3}
                value={form.learningOutcomes}
                onChange={(e) => setForm({ ...form, learningOutcomes: e.target.value })}
                placeholder="Build a responsive dashboard&#10;Understand component patterns"
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
              />
            </div>

            {!isConductorEdit && (
              <div className="sm:col-span-2">
                <label className="block font-label text-label-lg mb-1">
                  Assign Conductor
                </label>
                <select
                  value={form.conductorId}
                  onChange={(e) => {
                    const cId = e.target.value;
                    const found = conductors.find((c) => (c.uid || c.id) === cId);
                    setForm({
                      ...form,
                      conductorId: cId,
                      conductorName: found ? found.name || found.fullName : '',
                    });
                  }}
                  className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
                >
                  <option value="">Unassigned (Admin managed)</option>
                  {conductors.map((c) => (
                    <option key={c.uid || c.id} value={c.uid || c.id}>
                      {c.name || c.fullName} ({c.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-lg">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="rounded border-outline text-primary focus:ring-primary"
                />
                Publish immediately to Participant Discovery
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-outline-variant px-5 py-2.5 font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary/90"
            >
              {initialData ? 'Save Changes' : 'Create Workshop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
