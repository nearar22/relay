import { bandOf } from '../../lib/contract.js';

// A rubber-stamp mark for a verdict band. Rendered as an irregular ink ring
// with the band name, in the band color, blended like a real stamp.
export function BandStamp({ band, size = 'md', className = '', animate = false }) {
  const b = bandOf(band);
  const dims =
    size === 'lg'
      ? 'text-base px-4 py-2'
      : size === 'sm'
        ? 'text-[10px] px-2 py-1'
        : 'text-xs px-3 py-1.5';
  return (
    <span
      className={`stamp-ring inline-flex select-none items-center font-mono font-medium uppercase tracking-[0.18em] ${dims} ${
        animate ? 'animate-stamp-thud' : ''
      } ${className}`}
      style={{ color: b.color, transform: 'rotate(-8deg)' }}
      aria-label={`Ruling: ${b.label}`}
    >
      {b.label}
    </span>
  );
}

// A small circular continuity stamp showing the numeric reading.
export function ContinuityStamp({ value, label = 'continuity', className = '' }) {
  return (
    <span
      className={`stamp-ring inline-flex h-12 w-12 flex-col items-center justify-center rounded-full font-mono leading-none text-ink ${className}`}
      style={{ borderRadius: '999px', color: '#1a1714', transform: 'rotate(-5deg)' }}
      aria-label={`${label} ${value} of 100`}
    >
      <span className="text-sm font-semibold">{value}</span>
      <span className="mt-0.5 text-[7px] uppercase tracking-widest text-ink-faint">{label.slice(0, 4)}</span>
    </span>
  );
}

export default BandStamp;
