import { AnimatePresence } from 'framer-motion';
import PassageClipping from './PassageClipping.jsx';

// The single growing manuscript reel: one vertical column of canonical
// passages rendered head first (newest at top), each a torn-paper clipping.
// `freshId` marks the passage that just settled so it plays the stamp-thud.
export default function ManuscriptReel({ story, freshId }) {
  // Render newest (head) first so the reel grows downward from the composer.
  const ordered = [...story].reverse();

  return (
    <div className="relative space-y-10">
      {/* the spine line running down the reel */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-ink-line sm:block"
        aria-hidden="true"
      />
      <AnimatePresence initial={false}>
        {ordered.map((p) => (
          <div key={p.id} className="relative">
            <PassageClipping passage={p} fresh={p.id === freshId} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
