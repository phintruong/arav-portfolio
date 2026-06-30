"use client";

import { useRef } from "react";
import { DisplayBay } from "@/components/DisplayBay";
import { useZoom } from "@/components/transition/ZoomProvider";
import type { DisplayObject } from "@/lib/types";

/**
 * The hero display on a detail page. It is the "in" zoom's landing target
 * (data-zoom-display), and clicking it triggers the reverse "out" zoom back into
 * its card on the list page. A small pointer-move threshold distinguishes a
 * click (exit) from a drag (rotate the 3D model), so OrbitControls still works.
 */
export function DetailDisplay({
  display,
  accent,
  label,
  listHref,
  id,
  heightClass = "h-[360px] sm:h-[440px]",
}: {
  display: DisplayObject;
  accent: string;
  label?: string;
  listHref: string;
  id: string;
  heightClass?: string;
}) {
  const run = useZoom();
  const ref = useRef<HTMLDivElement>(null);
  const down = useRef<{ x: number; y: number } | null>(null);

  const exit = () => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    run({
      mode: "out",
      href: listHref,
      id,
      rect: { left: r.left, top: r.top, width: r.width, height: r.height },
      accent,
      display,
    });
  };

  return (
    <div
      ref={ref}
      data-zoom-display
      role="button"
      tabIndex={0}
      aria-label="Return to list"
      className="group relative cursor-pointer"
      onPointerDown={(e) => {
        down.current = { x: e.clientX, y: e.clientY };
      }}
      onMouseDown={(e) => {
        down.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const d = down.current;
        down.current = null;
        // treat as a click only if the pointer barely moved (a drag = rotate)
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return;
        exit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          exit();
        }
      }}
    >
      <DisplayBay
        display={display}
        accent={accent}
        label={label}
        interactive
        heightClass={heightClass}
      />
      <span className="pointer-events-none absolute left-3 bottom-3 z-20 flex items-center gap-1.5 rounded border border-line bg-bg/70 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.25em] text-faint opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
        <span style={{ color: accent }}>‹</span> Click to exit
      </span>
    </div>
  );
}
