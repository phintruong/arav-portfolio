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
    // Frameless: the hologram + its scanline flicker are radially masked so the
    // edges dissolve into the panel - no rectangular border, it just blends in.
    return (
      <div className="relative">
        <div
          className="holo-scan relative"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 82% 94% at 50% 50%, #000 60%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 82% 94% at 50% 50%, #000 60%, transparent 100%)",
          }}
        >
          <Turntable
            display={display}
            accent={displayAccent}
            interactive={interactive}
            className={`w-full ${heightClass}`}
          />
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
