import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Loader2, ExternalLink, X } from 'lucide-react';
import { txUrl } from '../../lib/contract.js';

const ToastContext = createContext(null);

let counter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (toast) => {
      const id = ++counter;
      const entry = { id, ...toast };
      setToasts((list) => [...list, entry]);
      if (toast.kind !== 'loading' && toast.duration !== 0) {
        setTimeout(() => dismiss(id), toast.duration || 7000);
      }
      return id;
    },
    [dismiss]
  );

  const update = useCallback((id, patch) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    if (patch.kind && patch.kind !== 'loading') {
      setTimeout(() => {
        setToasts((list) => list.filter((t) => t.id !== id));
      }, patch.duration || 8000);
    }
  }, []);

  const value = useMemo(() => ({ push, update, dismiss }), [push, update, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-3 p-4 sm:items-end sm:p-6"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastCard key={t.id} toast={t} onDismiss={() => dismiss(t.id)} onRetry={t.onRetry} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onDismiss, onRetry }) {
  const { kind, title, message, hash } = toast;
  const accent =
    kind === 'success'
      ? 'border-canon/50'
      : kind === 'error'
        ? 'border-vermilion/60'
        : 'border-ink-line';
  const Icon =
    kind === 'success' ? CheckCircle2 : kind === 'error' ? AlertTriangle : Loader2;
  const iconColor =
    kind === 'success' ? 'text-canon' : kind === 'error' ? 'text-vermilion' : 'text-ink-soft';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      className={`pointer-events-auto w-[min(92vw,22rem)] rounded-sm border ${accent} bg-paper shadow-clipraised`}
      role="status"
    >
      <div className="flex gap-3 p-4">
        <Icon size={18} className={`mt-0.5 shrink-0 ${iconColor} ${kind === 'loading' ? 'animate-spin' : ''}`} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm text-ink">{title}</p>
          {message && <p className="mt-1 text-xs leading-relaxed text-ink-soft">{message}</p>}
          <div className="mt-2 flex items-center gap-3">
            {hash && (
              <a
                href={txUrl(hash)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-vermilion hover:underline"
              >
                <ExternalLink size={12} /> View transaction
              </a>
            )}
            {kind === 'error' && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="text-xs font-medium text-ink underline-offset-2 hover:underline"
              >
                Retry
              </button>
            )}
          </div>
        </div>
        {kind !== 'loading' && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="shrink-0 rounded p-1 text-ink-faint transition hover:bg-ink/5 hover:text-ink"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
