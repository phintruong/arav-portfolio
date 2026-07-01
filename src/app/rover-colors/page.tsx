import type { DisplayObject } from "@/lib/types";
import { Turntable } from "@/components/three/Turntable";

/**
 * TEMPORARY color-picker island. Renders the rover hologram in 10 candidate
 * accent colors so Arav can just say "option 6". Not linked in nav; delete the
 * `src/app/rover-colors/` folder once the color is chosen.
 */

// Upright rover (clean -90deg on X, no Y term) so the deck sits flat, matching
// the chosen orientation on the detail page.
const roverDisplay: DisplayObject = {
  type: "model",
  src: "/models/rover.glb",
  rotation: [-1.5708, 0, 0],
};

const OPTIONS: { hex: string; name: string }[] = [
  { hex: "#22d3ee", name: "Cyan" },
  { hex: "#6bb6ff", name: "Sky Blue" },
  { hex: "#7c6bff", name: "Indigo" },
  { hex: "#b06bff", name: "Purple" },
  { hex: "#ff6bd0", name: "Pink" },
  { hex: "#ff4d5e", name: "Red" },
  { hex: "#ffab3d", name: "Amber Gold" },
  { hex: "#ffe14d", name: "Yellow" },
  { hex: "#5be07a", name: "Green" },
  { hex: "#eaf2ff", name: "Ice White" },
];

export default function RoverColorsPage() {
  return (
    <main className="min-h-screen bg-bg px-6 py-16 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
            Rover · Color Options
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-tight text-fg sm:text-5xl">
            Pick a color
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-faint">
            Same rover, ten accents. Tell me the option number you like (e.g.
            &quot;option 6&quot;) and I&apos;ll set it. Drag any model to spin it.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONS.map((opt, i) => (
            <figure
              key={opt.hex}
              className="panel relative overflow-hidden rounded-lg"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                <span
                  className="font-display text-lg font-bold uppercase tracking-tight"
                  style={{ color: opt.hex }}
                >
                  Option {i + 1}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  {opt.name} · {opt.hex}
                </span>
              </div>
              <Turntable
                display={roverDisplay}
                accent={opt.hex}
                interactive
                className="h-64 w-full"
              />
            </figure>
          ))}
        </div>
      </div>
    </main>
  );
}
