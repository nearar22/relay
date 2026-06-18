import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Archive, ChevronDown, GitBranch } from 'lucide-react';
import { BandStamp } from './ui/BandStamp.jsx';
import { bandOf } from '../lib/contract.js';
import { shortAddr, seededRange } from '../lib/format.js';
import { addressUrl } from '../lib/contract.js';

// The rejected-attempts margin: strained and broken passages that the editor
// read but never let join the story. Clipped to the side as smaller, faded
// scraps. Newest first.
export default function RejectedMargin({ rejected }) {
  const [open, setOpen] = useState(false);
  if (!rejected || rejected.length === 0) return null;

  return (
    <aside className="mx-auto mt-16 max-w-2xl" aria-label="Rejected attempts">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 border-b border-ink-line pb-2 text-left"
      >
        <Archive size={16} className="text-ink-faint" />
        <h3 className="font-display text-lg text-ink">Rejected attempts</h3>
        <span className="rounded-sm bg-ink/10 px-2 py-0.5 font-mono text-xs text-ink-soft">
          {rejected.length}
        </span>
        <ChevronDown
          size={16}
          className={`ml-auto text-ink-faint transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <p className="mt-2 text-xs text-ink-faint">
        Passages the editor read against the head and ruled strained or broken. They never joined
        the chain.
      </p>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 space-y-4 overflow-hidden"
          >
            {rejected.map((a) => {
              const b = bandOf(a.band);
              const rot = seededRange(a.id, -2, 2);
              return (
                <li
                  key={a.id}
                  className="relative border border-ink-line bg-paper-deep/50 px-4 py-4 opacity-90 shadow-clip"
                  style={{ transform: `rotate(${rot}deg)`, borderLeft: `3px solid ${b.color}` }}
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1 text-xs text-ink-soft">
                      <GitBranch size={11} />
                      {a.thread || 'thread'}
                    </span>
                    <BandStamp band={a.band} size="sm" />
                  </div>
                  <p className="font-display text-base leading-relaxed text-ink-soft line-through decoration-ink-faint/40">
                    {a.text}
                  </p>
                  {a.note && (
                    <p className="mt-2 text-xs italic leading-relaxed text-ink-faint">Editor: {a.note}</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-ink-faint">
                    <span>continuity {a.continuity}</span>
                    <span>contradiction {a.contradiction}</span>
                    {a.author && (
                      <a
                        href={addressUrl(a.author)}
                        target="_blank"
                        rel="noreferrer"
                        className="transition hover:text-vermilion"
                      >
                        {shortAddr(a.author)}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </aside>
  );
}
