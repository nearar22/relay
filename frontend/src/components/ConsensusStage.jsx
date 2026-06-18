import { motion } from 'framer-motion';
import { Stamp, ScanLine } from 'lucide-react';
import { statusName } from '../lib/tx.js';

// Staged during a propose write (1 to 5 min): the editor is reading the
// proposed passage against the head. A stamp hovers over the page while the
// real live tx status is surfaced. This is the consensus moment.
export default function ConsensusStage({ phase, liveStatus }) {
  const reading = phase === 'examining' || phase === 'submitting' || phase === 'wallet';
  if (!reading) return null;

  const label =
    phase === 'wallet'
      ? 'Awaiting your signature'
      : phase === 'submitting'
        ? 'Submitting to the chain'
        : 'Examining continuity';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="relative mx-auto max-w-2xl overflow-hidden border border-vermilion/40 bg-paper-deep px-6 py-8 shadow-clip"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <motion.div
          className="text-vermilion/15"
          animate={{ rotate: [-6, -3, -6], scale: [1, 1.06, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Stamp size={160} />
        </motion.div>
      </div>

      <div className="relative flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 text-vermilion">
          <ScanLine size={18} className="animate-pulse" />
          <span className="font-display text-xl">The editor is reading</span>
        </span>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
          Your passage is being judged against the current head of the story. A ruling can take one
          to five minutes while validators reach consensus.
        </p>
        <div className="mt-4 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-faint">
          <span className="h-2 w-2 animate-ping rounded-full bg-vermilion" />
          {label}
          {liveStatus && <span className="text-ink-soft">({statusName(liveStatus)})</span>}
        </div>
      </div>
    </motion.div>
  );
}
