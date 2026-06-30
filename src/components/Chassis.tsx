import { type ReactNode } from "react";

type Corner = "tl" | "tr" | "bl" | "br";

/**
 * Mount bay: frames its child so the block reads as bolted into the panel
 * (corner brackets with bolts + a top mounting rail + a bottom seam), not
 * floating. Neutral steel/carbide hardware only - no glow; the projected
 * holograms stay the only light in the assembly. Hardware is md+ only so the
 * stacked mobile layout stays clean.
 */
export function Chassis({
  children,
  bay,
  className = "",
}: {
  children: ReactNode;
  bay?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      {/* top mounting rail: seam + bolt row + bay tags */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-7 hidden md:block"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-steel-edge/50 to-transparent" />
        <div className="mt-1 flex items-center justify-between">
          <span className="font-mono text-[8px] uppercase tracking-[0.35em] text-faint/60">
            {bay ?? "Mount"}
          </span>
          <div className="flex flex-1 items-center justify-center gap-10 px-10">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="rivet h-[5px] w-[5px]" />
            ))}
          </div>
          <span className="font-mono text-[8px] uppercase tracking-[0.35em] text-faint/60">
            Secured
          </span>
        </div>
      </div>

      {/* corner mounting brackets */}
      <Bracket pos="tl" />
      <Bracket pos="tr" />
      <Bracket pos="bl" />
      <Bracket pos="br" />

      {children}

      {/* bottom seam where the next panel meets */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-10 -bottom-7 hidden h-px bg-gradient-to-r from-transparent via-steel-edge/40 to-transparent md:block"
      />
    </div>
  );
}

function Bracket({ pos }: { pos: Corner }) {
  const corner: Record<Corner, string> = {
    tl: "-left-2.5 -top-2.5 border-l-2 border-t-2 rounded-tl",
    tr: "-right-2.5 -top-2.5 border-r-2 border-t-2 rounded-tr",
    bl: "-left-2.5 -bottom-2.5 border-l-2 border-b-2 rounded-bl",
    br: "-right-2.5 -bottom-2.5 border-r-2 border-b-2 rounded-br",
  };
  const bolt: Record<Corner, string> = {
    tl: "left-1 top-1",
    tr: "right-1 top-1",
    bl: "left-1 bottom-1",
    br: "right-1 bottom-1",
  };
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute hidden h-7 w-7 border-steel-edge/70 md:block ${corner[pos]}`}
    >
      <span className={`rivet absolute h-[5px] w-[5px] ${bolt[pos]}`} />
    </span>
  );
}
