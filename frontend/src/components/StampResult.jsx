import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { BandStamp } from './ui/BandStamp.jsx';
import { bandOf } from '../lib/contract.js';

// Shows the ruling once the editor decides. CANON drops the passage onto the
// reel (handled by the reel), so here we show a brief confirmation; STRAINED
// or BROKEN shows the stamp and the editor note before it moves to the margin.
export default function StampResult({ phase, passage, attempt, onDismiss }) {
  if (phase !== 'canon' && phase !== 'rejected') return null;

  if (phase === 'canon') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto flex max-w-2xl items-center gap-3 border border-canon/40 bg-canon/5 px-5 py-4 shadow-clip"
        role="status"
      >
        <CheckCircle2 size={22} className="shrink-0 text-canon" />
        <div className="flex-1">
          <p className="font-display text-lg text-ink">Ruled canon</p>
          <p className="text-sm text-ink-soft">
            The passage settled onto the reel as entry {passage?.index ?? ''}.
          </p>
        </div>
        <BandStamp band="canon" animate />
        <button
          type="button"
          onClick={onDismiss}
          className="ml-2 text-xs font-medium text-ink-soft underline-offset-2 hover:underline"
        >
          Continue
        </button>
      </motion.div>
    );
  }

  const b = bandOf(attempt?.band);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl border px-5 py-4 shadow-clip"
      style={{ borderColor: `${b.color}66`, background: `${b.color}0d` }}
      role="status"
    >
      <div className="flex items-center gap-3">
        <XCircle size={22} className="shrink-0" style={{ color: b.color }} />
        <div className="flex-1">
          <p className="font-display text-lg text-ink">Did not join the story</p>
          <p className="text-sm text-ink-soft">{b.note}. Clipped to the rejected margin.</p>
        </div>
        <BandStamp band={attempt?.band} animate />
      </div>
      {attempt?.note && (
        <p className="mt-3 border-l-2 pl-3 text-sm italic leading-relaxed text-ink-soft" style={{ borderColor: `${b.color}66` }}>
          Editor: {attempt.note}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between text-xs text-ink-faint">
        <span className="font-mono">
          continuity {attempt?.continuity ?? 0} / contradiction {attempt?.contradiction ?? 0}
        </span>
        <button
          type="button"
          onClick={onDismiss}
          className="font-medium text-ink-soft underline-offset-2 hover:underline"
        >
          Try another passage
        </button>
      </div>
    </motion.div>
  );
}
