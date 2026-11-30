import { Flame, Star } from 'lucide-react';
import { getStatusTone } from '../utils/formatters';

export function StarRating({ rating }: { rating?: number }) {
  const n = Math.min(Math.max(Math.round(rating || 0), 0), 5);
  if (!n) return null;

  return (
    <span
      className="inline-flex items-center gap-0.5 text-[var(--gld)]"
      aria-label={`${n} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, idx) => (
        <Star
          key={idx}
          size={12}
          className={idx < n ? 'fill-current' : 'opacity-25'}
          strokeWidth={1.75}
        />
      ))}
    </span>
  );
}

export function SpiceRating({ spice }: { spice?: number }) {
  const n = Math.min(Math.max(Math.round(spice || 0), 0), 5);
  if (!n) return null;

  return (
    <span
      className="inline-flex items-center gap-0.5 text-[var(--red)]"
      aria-label={`Spice level ${n} out of 5`}
    >
      {Array.from({ length: n }, (_, idx) => (
        <Flame key={idx} size={12} className="fill-current" strokeWidth={1.5} />
      ))}
    </span>
  );
}

export function StatusLabel({ status }: { status?: string }) {
  if (!status) return null;
  const tone = getStatusTone(status);

  return (
    <span
      className="inline-block text-[10px] px-2 py-0.5 rounded-md font-medium whitespace-nowrap"
      style={{
        backgroundColor: tone.bg,
        color: tone.text,
        border: `1px solid ${tone.border}`,
      }}
    >
      {status}
    </span>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  const strVal = String(value);
  const isCompact = strVal.length > 8;

  return (
    <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[10px] px-3 py-3 text-center">
      <div className="text-[11px] text-[var(--txtd)] tracking-wide mb-1">{label}</div>
      <div
        className={`font-display font-semibold text-[var(--gldi)] tabular-nums truncate ${
          isCompact ? 'text-sm leading-7' : 'text-[22px] leading-7'
        }`}
        title={strVal}
      >
        {strVal}
      </div>
      {sub ? <div className="text-[10px] text-[var(--gldd)] mt-0.5 tabular-nums">{sub}</div> : null}
    </div>
  );
}
