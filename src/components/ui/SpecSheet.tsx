import type { SpecRow } from "@/lib/types";

/**
 * SpaceX-style spec sheet: LABEL (mono, muted) → value (display), separated by
 * hairline dividers. Hovering a row lights its label + divider blue.
 */
export function SpecSheet({
  rows,
  className = "",
}: {
  rows: SpecRow[];
  className?: string;
}) {
  return (
    <dl className={className}>
      {rows.map((r, i) => (
        <div
          key={`${r.label}-${i}`}
          className="group flex items-baseline justify-between gap-6 border-t border-line py-3 transition-colors last:border-b hover:border-accent/40"
        >
          <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted transition-colors group-hover:text-accent">
            {r.label}
          </dt>
          <dd className="text-right font-display text-sm font-medium text-fg">
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
