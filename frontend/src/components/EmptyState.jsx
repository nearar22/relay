import { BookOpen } from 'lucide-react';

// A crafted intro shown above the seed composer when the story is unseeded.
export default function EmptyState() {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <span
        className="stamp-ring mx-auto mb-4 flex h-14 w-14 items-center justify-center text-vermilion"
        style={{ transform: 'rotate(-6deg)' }}
        aria-hidden="true"
      >
        <BookOpen size={24} />
      </span>
      <h2 className="font-display text-3xl text-ink sm:text-4xl">A blank page</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
        No story has been seeded yet. The first passage sets the scene and becomes the head that
        every future proposal answers to. Begin it below.
      </p>
    </div>
  );
}
