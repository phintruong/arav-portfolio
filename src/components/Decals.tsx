/**
 * Persistent HUD backdrop - fixed, behind all content (z-0).
 * Engineering grid + top glow + faint scanlines + corner ticks + edge label.
 * Purely decorative; pointer-events disabled.
 */

const GRID =
  "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)";

const TOP_MASK =
  "radial-gradient(ellipse 85% 60% at 50% 0%, #000 35%, transparent 100%)";

export function Decals() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* engineering grid, faded toward the bottom */}
      <div
        className="absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage: GRID,
          backgroundSize: "64px 64px",
          maskImage: TOP_MASK,
          WebkitMaskImage: TOP_MASK,
        }}
      />
      {/* cool top glow */}
      <div
        className="absolute -top-[18vmax] left-1/2 h-[58vmax] w-[58vmax] -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(76,194,255,0.09), transparent 62%)",
        }}
      />
      {/* faint scanlines */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-screen"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, #cfeaff 0, #cfeaff 1px, transparent 1px, transparent 3px)",
        }}
      />

      {/* corner ticks */}
      <span className="absolute left-4 top-4 h-6 w-6 border-l border-t border-accent/30" />
      <span className="absolute right-4 top-4 h-6 w-6 border-r border-t border-accent/30" />
      <span className="absolute bottom-4 left-4 h-6 w-6 border-b border-l border-accent/30" />
      <span className="absolute bottom-4 right-4 h-6 w-6 border-b border-r border-accent/30" />

      {/* right edge label - hands off to the scroll mechanism at xl */}
      <span className="absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-90 font-mono text-[9px] uppercase tracking-[0.5em] text-faint/70 lg:block xl:hidden">
        SYS · ARAV-PATEL · AEROSPACE
      </span>
    </div>
  );
}
