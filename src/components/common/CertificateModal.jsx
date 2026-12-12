import React from 'react';

export default function CertificateModal({ open, participantName, workshop, passId, onClose }) {
  if (!open || !workshop) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-surface border border-outline-variant shadow-2xl overflow-hidden">
        {/* Certificate Body */}
        <div className="p-8 sm:p-10 bg-gradient-to-br from-soft-lilac via-surface to-warm-cream border-b border-outline-variant text-center space-y-6 relative">
          <div className="flex items-center justify-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg">workspace_premium</span>
            </div>
            <span className="font-headline text-title-lg text-on-surface">SkillConnect</span>
          </div>

          <div className="space-y-1">
            <p className="font-label text-label-sm uppercase tracking-widest text-primary">
              Certificate of Participation
            </p>
            <h2 className="font-display text-headline-lg text-on-surface">{participantName}</h2>
          </div>

          <p className="font-body text-body-lg text-on-surface-muted max-w-lg mx-auto">
            has successfully attended and completed the community workshop
          </p>

          <div className="rounded-xl bg-surface/90 border border-outline-variant p-4 max-w-lg mx-auto">
            <h3 className="font-headline text-title-lg text-primary">{workshop.title}</h3>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              {workshop.displayDate || workshop.date} · {workshop.city} ({workshop.venue})
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4 max-w-md mx-auto text-left border-t border-outline-variant">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Workshop Host</p>
              <p className="font-title text-title-md text-on-surface">
                {workshop.conductorName || workshop.organizerName || 'SkillConnect'}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Credential ID</p>
              <p className="font-mono text-mono-sm text-primary">{passId}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-surface flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full bg-soft-lilac text-primary px-5 py-2.5 font-label text-label-lg hover:bg-surface-container-high inline-flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-title-md">print</span>
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary/90"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
