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
    // Unboxed hologram, framed inside an explicit safe area. Bounds-based model
    // fitting in TurntableScene keeps every rotating extremity in this bay.
    const mask =
      "radial-gradient(ellipse 80% 112% at 50% 44%, #000 62%, transparent 100%)";
    return (
      <div className="relative">
        {/* reserved footprint - defines layout + the zoom rect; NOT clipped */}
        <div className={`relative w-full overflow-hidden rounded-lg ${heightClass}`}>
          {/* accent bloom cast onto the page behind the projection */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              width: "100%",
              height: "100%",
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
          {/* The inset remains stable from 320px through large desktop widths. */}
          <div
            className={`absolute inset-[3%] ${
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
          <span className="meta-label pointer-events-none absolute left-2 top-2 z-10 rounded bg-bg/75 px-2 py-1 text-faint">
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
          <span className="meta-label pointer-events-none absolute left-3 top-3 z-10 rounded bg-bg/75 px-2 py-1 text-faint">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
