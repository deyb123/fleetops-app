import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ToastType } from '../types/fleet';

const TOAST_STYLES: Record<
  ToastType,
  { wrap: string; bar: string; Icon: React.FC<{ className?: string }> }
> = {
  success: {
    wrap: 'bg-success-container text-success',
    bar: 'bg-accent-green',
    Icon: CheckCircle2,
  },
  error: {
    wrap: 'bg-danger-container text-danger-dark',
    bar: 'bg-danger',
    Icon: AlertCircle,
  },
  warning: {
    wrap: 'bg-warning-container text-on-warning-container',
    bar: 'bg-warning',
    Icon: AlertTriangle,
  },
  info: {
    wrap: 'bg-primary-container text-primary',
    bar: 'bg-primary',
    Icon: Info,
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFleet();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 inset-x-4 sm:inset-x-auto sm:top-5 sm:right-5 sm:w-96 z-[70] flex flex-col gap-gutter-md pointer-events-none no-print"
    >
      {toasts.map((toast) => {
        const cfg = TOAST_STYLES[toast.type];
        const IconComp = cfg.Icon;
        return (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className="toast-enter pointer-events-auto relative overflow-hidden bg-surface border border-border rounded shadow-lg p-gutter-lg flex items-start gap-gutter-md"
          >
            <div
              className={`w-8 h-8 rounded-full ${cfg.wrap} flex items-center justify-center flex-shrink-0`}
            >
              <IconComp className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-title text-title-sm text-on-surface">{toast.title}</p>
              {toast.description && (
                <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss feedback"
              className="inline-flex items-center justify-center w-6 h-6 rounded text-on-surface-variant hover:bg-surface-subtle"
            >
              <X className="w-4 h-4" />
            </button>
            <div className={`absolute bottom-0 left-0 h-1 w-full ${cfg.bar}`} />
          </div>
        );
      })}
    </div>
  );
};
