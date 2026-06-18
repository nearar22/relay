import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

// A confirmation dialog shown before a write. Focus is trapped lightly and
// Escape closes it. Used before seeding and before proposing a passage.
export function ConfirmDialog({ open, title, children, confirmLabel, onConfirm, onCancel, busy }) {
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    confirmRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => !busy && onCancel?.()} />
          <motion.div
            initial={{ opacity: 0, y: 16, rotate: -0.6 }}
            animate={{ opacity: 1, y: 0, rotate: -0.6 }}
            exit={{ opacity: 0, y: 10 }}
            className="relative w-[min(94vw,30rem)] border border-ink-line bg-paper p-6 shadow-clipraised"
          >
            <div className="absolute -top-3 left-8 h-6 w-24 tape" style={{ transform: 'rotate(-3deg)' }} />
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl text-ink">{title}</h2>
              <button
                type="button"
                onClick={() => !busy && onCancel?.()}
                aria-label="Close dialog"
                className="rounded p-1 text-ink-faint transition hover:bg-ink/5 hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-3 text-sm leading-relaxed text-ink-soft">{children}</div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={busy}
                className="rounded-sm border border-ink-line px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-ink/5 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                ref={confirmRef}
                type="button"
                onClick={onConfirm}
                disabled={busy}
                className="rounded-sm bg-vermilion px-4 py-2 text-sm font-semibold text-paper transition hover:bg-vermilion-deep disabled:opacity-60"
              >
                {busy ? 'Working' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ConfirmDialog;
