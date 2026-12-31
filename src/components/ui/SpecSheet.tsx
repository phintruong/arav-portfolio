import type { SpecRow } from "@/lib/types";

/**
 * Machined data-plate: a recessed steel panel with bolt heads at the corners.
 * Rows read like an etched spec sheet - LABEL (mono) → value, hairline
 * dividers, blue on hover.
 */
export function SpecSheet({
  rows,
  className = "",
}: {
  rows: SpecRow[];
  className?: string;
}) {
  return (
    <div className={`panel-inset relative rounded-md px-5 py-4 ${className}`}>
      <span className="rivet absolute left-2 top-2" />
      <span className="rivet absolute right-2 top-2" />
      <span className="rivet absolute bottom-2 left-2" />
      <span className="rivet absolute right-2 bottom-2" />

      <dl className="px-1">
        {rows.map((r, i) => (
          <div
            key={`${r.label}-${i}`}
            className="group grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-baseline gap-3 border-t border-line/70 py-2.5 transition-colors first:border-t-0 hover:border-accent/40 sm:gap-5"
          >
            <dt className="meta-label text-muted transition-colors group-hover:text-accent">
              {r.label}
            </dt>
            <dd className="text-right font-display text-sm font-medium text-fg [overflow-wrap:anywhere]">
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
