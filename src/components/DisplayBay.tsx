import { Turntable } from "@/components/three/Turntable";
import type { CSSProperties } from "react";
import type { DisplayObject } from "@/lib/types";

/**
 * Display housing for an entry's turntable. 3D models render FRAMELESS - the
 * hologram floats on the panel, projected up from its emitter device - while
 * company logos, emblems and images keep the hard carbide housing. Hard metal
 * frames the logos; the models are pure projected light.
 */
export function DisplayBay({
  display,
  accent,
  label,
  interactive = false,
  heightClass = "h-[300px] sm:h-[340px]",
}: {
  display: DisplayObject;
  accent: string;
  label?: string;
  interactive?: boolean;
  heightClass?: string;
}) {
  const is3D = display.type === "placeholder" || display.type === "model";
  const displayAccent = display.type === "logo" && display.tint ? display.tint : accent;

  if (is3D) {
    // Unboxed hologram: the projection oversizes past its reserved footprint so
    // it rises off the top and spills toward the content - it reads as standing
    // in the page's own space, not trapped in a screen. Its rectangle is
    // radially dissolved (no border), it blooms accent light onto the panel
    // behind it, and a contact pool grounds the emitter to the page surface.
    // Kept in normal flow (not absolute) so the R3F canvas still measures its
    // size; the overflow is click-through on non-interactive feed cards so it
    // can lap over text without stealing pointer events (readability preserved).
    const mask =
      "radial-gradient(ellipse 80% 112% at 50% 44%, #000 62%, transparent 100%)";
    return (
      <div className="relative">
        {/* reserved footprint - defines layout + the zoom rect; NOT clipped */}
        <div className={`relative w-full ${heightClass}`}>
          {/* accent bloom cast onto the page behind the projection */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              width: "150%",
              height: "160%",
              background: `radial-gradient(ellipse at center, ${displayAccent}22, transparent 60%)`,
              filter: "blur(12px)",
            }}
          />
          {/* contact light pool - the emitter sitting on the page surface */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-[3%] left-1/2 h-12 -translate-x-1/2"
            style={{
              width: "76%",
              background: `radial-gradient(ellipse at center, ${displayAccent}3a, transparent 72%)`,
              filter: "blur(7px)",
            }}
          />
          {/* the projection itself, oversized (in flow) so it breaks the frame.
              No holo-scan scanline layer here: it would tile a visible rectangle
              across the bay, and the model already reads as a hologram. The
              radial mask dissolves the model's own edges into the page. */}
          <div
            className={`relative h-[130%] w-[112%] -ml-[6%] -translate-y-[9%] ${
              interactive ? "" : "pointer-events-none"
            }`}
            style={{ WebkitMaskImage: mask, maskImage: mask }}
          >
            <Turntable
              display={display}
              accent={displayAccent}
              interactive={interactive}
              className="h-full w-full"
            />
          </div>
        </div>
        {label && (
          <span className="pointer-events-none absolute left-1 top-1 z-10 font-mono text-[9px] uppercase tracking-[0.25em] text-faint">
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="carbide glint relative rounded-lg p-2.5">
      <span className="rivet absolute left-2.5 top-2.5 z-20" />
      <span className="rivet absolute right-2.5 top-2.5 z-20" />
      <span className="rivet absolute bottom-2.5 left-2.5 z-20" />
      <span className="rivet absolute right-2.5 bottom-2.5 z-20" />
      <div className="panel-inset holo-scan relative overflow-hidden rounded">
        <Turntable
          display={display}
          accent={displayAccent}
          interactive={interactive}
          className={`w-full ${heightClass}`}
        />
        <span
          className="holo-emitter pointer-events-none absolute bottom-0 left-1/2 h-14 w-2/3 -translate-x-1/2"
          style={
            {
              "--holo-color": displayAccent,
            } as CSSProperties
          }
        />
        {label && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 font-mono text-[9px] uppercase tracking-[0.25em] text-faint">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
