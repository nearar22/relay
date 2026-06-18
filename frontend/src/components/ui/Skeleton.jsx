export function Skeleton({ className = '' }) {
  return <div className={`skeleton animate-shimmer rounded bg-ink/5 ${className}`} />;
}

// A stack of placeholder clippings while the chain loads.
export function ReelSkeleton() {
  return (
    <div className="space-y-8" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="mx-auto max-w-2xl rounded-sm border border-ink-line bg-paper-deep/70 p-6 shadow-clip"
          style={{ transform: `rotate(${i % 2 ? 0.6 : -0.7}deg)` }}
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-3 w-24" />
            <div className="ml-auto">
              <Skeleton className="h-10 w-10 rounded" />
            </div>
          </div>
          <Skeleton className="mt-4 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-11/12" />
          <Skeleton className="mt-2 h-3 w-4/5" />
        </div>
      ))}
    </div>
  );
}

export default Skeleton;
