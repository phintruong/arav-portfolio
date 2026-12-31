"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Info } from "lucide-react";

/**
 * Info affordance for a skill group: an "i" button that reveals the group's
 * description. Pointer users get it on hover/focus; a tap TOGGLES it open and it
 * stays up until you tap the button again, tap outside, or press Escape - per
 * Arav, keep the tooltip but make it persist on touch rather than needing a
 * constant hover. Replaces the always-visible description paragraph.
 */
export function SkillInfo({
  label,
  description,
}: {
  label: string;
  description: string;
}) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();
  const open = pinned || hovered;

  // While pinned open, a tap outside or Escape dismisses it.
  useEffect(() => {
    if (!pinned) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setPinned(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPinned(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinned]);

  return (
    <span ref={wrapRef} className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`About ${label}`}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setPinned((v) => !v)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="-m-1 grid place-items-center rounded-full p-1 text-faint/70 outline-none transition-colors hover:text-accent focus-visible:text-accent aria-expanded:text-accent"
      >
        <Info size={12} strokeWidth={2} aria-hidden="true" />
      </button>
      <span
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-52 rounded-md border border-line bg-surface/95 px-3 py-2 text-[11px] normal-case leading-snug tracking-normal text-muted shadow-lg backdrop-blur-sm transition-opacity duration-150 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      >
        {description}
      </span>
    </span>
  );
}
