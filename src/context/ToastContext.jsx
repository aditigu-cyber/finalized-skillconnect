import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map((toast) => {
          const palette =
            toast.type === 'error'
              ? 'bg-error text-on-error'
              : toast.type === 'info'
              ? 'bg-on-surface text-surface'
              : 'bg-success text-on-success';
          const icon =
            toast.type === 'error'
              ? 'error'
              : toast.type === 'info'
              ? 'info'
              : 'check_circle';

          return (
            <div
              key={toast.id}
              className={`${palette} pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg transition-all duration-surface-enter`}
            >
              <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                {icon}
              </span>
              <span className="text-body-md font-semibold flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="opacity-80 hover:opacity-100 p-1 rounded-full"
                aria-label="Dismiss notification"
              >
                <span className="material-symbols-outlined text-body-md">close</span>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
