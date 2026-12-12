import React from 'react';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl border border-outline-variant">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              destructive ? 'bg-error/10 text-error' : 'bg-soft-lilac text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {destructive ? 'warning' : 'help'}
            </span>
          </div>
          <div className="flex-1">
            <h3 id="confirm-dialog-title" className="font-headline text-title-lg text-on-surface">
              {title}
            </h3>
            <p className="mt-1.5 font-body text-body-md text-on-surface-muted">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-outline-variant bg-surface px-5 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors duration-state-change"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-full px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
              destructive
                ? 'bg-error text-on-error hover:bg-error/90'
                : 'bg-primary text-on-primary hover:bg-primary/90'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
