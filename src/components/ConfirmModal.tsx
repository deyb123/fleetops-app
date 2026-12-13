import React, { useEffect, useState } from 'react';
import { HelpCircle, Trash2, X } from 'lucide-react';
import { useFleet } from '../context/FleetContext';

export const ConfirmModal: React.FC = () => {
  const { confirmState, closeConfirm, showToast } = useFleet();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) closeConfirm();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, closeConfirm, submitting]);

  if (!confirmState) return null;

  const isDanger = confirmState.variant === 'danger';

  const handleConfirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await confirmState.onConfirm();
      closeConfirm();
    } catch (err) {
      showToast(
        'error',
        'Action failed',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-scrim/70 flex items-center justify-center p-4"
      onClick={() => !submitting && closeConfirm()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        onClick={(e) => e.stopPropagation()}
        className="modal-enter w-full max-w-md bg-surface text-on-surface border border-border rounded-md shadow-xl p-gutter-xl"
      >
        <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
          <div className="flex items-start gap-gutter-md">
            <div
              className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                isDanger
                  ? 'bg-danger-container text-on-danger-container'
                  : 'bg-primary-container text-on-primary-container'
              }`}
            >
              {isDanger ? <Trash2 className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />}
            </div>
            <div>
              <h2 id="confirm-title" className="font-headline text-headline-md text-dark-navy">
                {confirmState.title}
              </h2>
              <p
                id="confirm-desc"
                className="font-body text-body-md text-on-surface-variant mt-gutter-xs"
              >
                {confirmState.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={closeConfirm}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </header>
        <footer className="flex items-center justify-end gap-gutter-md pt-gutter-lg border-t border-border">
          <button
            type="button"
            disabled={submitting}
            onClick={closeConfirm}
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-surface text-on-surface border border-border-strong hover:bg-surface-subtle font-label text-label-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded font-label text-label-lg ${
              isDanger
                ? 'bg-danger-dark text-on-danger-dark hover:bg-on-danger-container'
                : 'bg-primary text-on-primary hover:bg-dark-navy'
            }`}
          >
            {submitting ? 'Processing...' : confirmState.confirmLabel || 'Confirm'}
          </button>
        </footer>
      </div>
    </div>
  );
};
