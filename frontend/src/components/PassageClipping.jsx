import { motion } from 'framer-motion';
import { GitBranch, User } from 'lucide-react';
import { BandStamp, ContinuityStamp } from './ui/BandStamp.jsx';
import { addressUrl } from '../lib/contract.js';
import { shortAddr, seededRange } from '../lib/format.js';

// A single canonical passage rendered as a torn-paper clipping taped and
// stamped onto the board. Index, continuity stamp, and thread label are part
// of the clipping. `fresh` triggers the stamp-thud settle animation.
export default function PassageClipping({ passage, fresh = false }) {
  const rotate = seededRange(passage.id + 'r', -1.4, 1.4);
  const tapeRotate = seededRange(passage.id + 't', -6, 6);
  const tapeLeft = seededRange(passage.id + 'l', 24, 60);

  return (
    <motion.article
      layout
      initial={fresh ? { opacity: 0, y: -40, scale: 1.04 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      className="relative mx-auto max-w-2xl"
      style={{ rotate: `${rotate}deg` }}
    >
      {/* tape strip across the top */}
      <div
        className="absolute -top-3 z-10 h-6 w-28"
        style={{ left: `${tapeLeft}%`, transform: `translateX(-50%) rotate(${tapeRotate}deg)` }}
        aria-hidden="true"
      >
        <div className="h-full w-full tape" />
      </div>

      <div className="relative border border-ink-line bg-paper-deep px-6 py-6 shadow-clip sm:px-8 sm:py-7">
        <header className="mb-3 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-mono text-sm text-paper"
              aria-hidden="true"
            >
              {passage.index}
            </span>
            <div className="leading-tight">
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-faint">
                passage {passage.id}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-ink-soft">
                <GitBranch size={11} />
                {passage.thread || 'thread'}
              </p>
            </div>
          </div>
          {passage.index > 1 && (
            <ContinuityStamp value={passage.continuity} label="continuity" />
          )}
        </header>

        <p className="font-display text-lg leading-relaxed text-ink sm:text-xl">{passage.text}</p>

        {passage.note && passage.index > 1 && (
          <p className="mt-4 border-l-2 border-ink-line pl-3 text-sm italic leading-relaxed text-ink-soft">
            Editor: {passage.note}
          </p>
        )}

        <footer className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-faint">
          {passage.author && (
            <a
              href={addressUrl(passage.author)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono transition hover:text-vermilion"
            >
              <User size={11} />
              {shortAddr(passage.author)}
            </a>
          )}
          {passage.index === 1 && <BandStamp band="canon" size="sm" />}
          {passage.index > 1 && (
            <span className="font-mono">contradiction {passage.contradiction}</span>
          )}
        </footer>
      </div>
    </motion.article>
  );
}
