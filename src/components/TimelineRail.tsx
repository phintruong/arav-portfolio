"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { EntryKind } from "@/lib/types";
import { useHeroHandoff } from "@/lib/useHeroHandoff";

export interface RailNode {
  id: string;
  label: string;
  detail: string;
  kind: EntryKind;
}

/**
 * Fixed left timeline rail. Tracks which entry is in view (cheap
 * IntersectionObserver, no scroll-jacking) and fills the line up to it. Click a
 * node to smooth-scroll there. Hidden below lg; the page reads fine without it.
 */
export function TimelineRail({ nodes }: { nodes: RailNode[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  // Home-page handoff: the rail sits below the hero and scrolls up into its
  // fixed resting position, so the viewport arrives at it instead of fading it in.
  const { entryY } = useHeroHandoff();

  useEffect(() => {
    const sections = nodes
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => el !== null);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = nodes.findIndex((n) => n.id === e.target.id);
            if (idx >= 0) setActive(idx);
          }
        }
      },
      // a thin band across the viewport centre marks the "active" section
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [nodes]);

  if (nodes.length === 0) return null;

  const fill = nodes.length > 1 ? (active / (nodes.length - 1)) * 100 : 0;
  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });

  return (
    <motion.div
      style={{ y: entryY }}
      className="fixed left-6 top-1/2 z-30 hidden lg:block xl:left-10"
    >
    <aside aria-label="Engineering work timeline" className="relative h-[60vh] max-h-[560px] w-52 -translate-y-1/2">
      <TimelineProjectors />

      {/* header */}
      <p aria-hidden="true" className="absolute -top-8 left-12 font-mono text-[10px] uppercase tracking-[0.35em] text-faint/70">
        ◦ Timeline
      </p>

      {/* track */}
      <div className="absolute left-0 top-0 h-full w-px bg-line" />
      <div
        className="absolute left-0 top-0 w-px bg-accent transition-[height] duration-500 ease-out"
        style={{ height: `${fill}%`, boxShadow: "0 0 8px var(--color-accent)" }}
      />
      {/* progress marker (delta) */}
      <div
        className="absolute -left-[5px] transition-[top] duration-500 ease-out"
        style={{ top: `${fill}%` }}
      >
        <svg width="11" height="11" viewBox="0 0 11 11" className="-translate-y-1/2">
          <path d="M5.5 0 L11 9 L5.5 6.5 L0 9 Z" fill="var(--color-accent)" />
        </svg>
      </div>

      {/* nodes */}
      {nodes.map((n, i) => {
        const top = nodes.length > 1 ? (i / (nodes.length - 1)) * 100 : 0;
        const isActive = i === active;
        const isLit = i <= active;
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => jump(n.id)}
            aria-label={`Jump to ${n.label}: ${n.detail}`}
            aria-current={isActive ? "step" : undefined}
            style={{ top: `${top}%` }}
            className="control-target group absolute -left-[22px] flex w-[230px] -translate-y-1/2 items-center gap-3 pl-[22px] pr-2 text-left"
          >
            <span
              className="-ml-[3.5px] block h-2 w-2 rotate-45 border transition-all duration-300"
              style={{
                borderColor: isLit ? "var(--color-accent)" : "var(--color-faint)",
                background: isActive ? "var(--color-accent)" : "transparent",
                boxShadow: isActive ? "0 0 10px var(--color-accent)" : "none",
              }}
            />
            <span className="flex flex-col leading-tight">
              <span
                className={`max-w-[155px] truncate font-mono text-xs tracking-[0.14em] transition-colors ${
                  isActive ? "text-accent" : "text-faint"
                }`}
              >
                {n.label}
              </span>
              <span
                className={`max-w-[155px] truncate text-xs text-muted transition-opacity duration-300 ${
                  isActive ? "opacity-100" : "opacity-0 group-hover:opacity-80 group-focus-visible:opacity-100"
                }`}
              >
                {n.detail}
              </span>
            </span>
          </button>
        );
      })}
    </aside>
    </motion.div>
  );
}

function TimelineProjectors() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -bottom-32 -left-[72px] -top-32 z-0 w-36"
    >
      <div className="absolute bottom-28 left-[71px] top-28 w-[38px] bg-accent/10 blur-xl" />
      <div className="absolute bottom-28 left-[71px] top-28 w-px bg-accent/25 shadow-[0_0_18px_rgba(76,194,255,0.4)]" />
      <ProjectorPad side="top" />
      <ProjectorPad side="bottom" />
    </div>
  );
}

function ProjectorPad({ side }: { side: "top" | "bottom" }) {
  return (
    <div
      className={`absolute left-4 h-28 w-28 ${side === "top" ? "top-0 rotate-180" : "bottom-0"}`}
    >
      <svg viewBox="0 0 96 96" className="h-full w-full overflow-visible">
        <path d="M48 18 L9 70 L87 70 Z" fill="var(--color-accent)" opacity="0.08" />
        <path d="M48 18 L25 69 L71 69 Z" fill="var(--color-accent)" opacity="0.12" />
        <path d="M48 18 L42 69 L54 69 Z" fill="var(--color-accent)" opacity="0.2" />
        {[20, 32, 48, 64, 76].map((x) => (
          <line
            key={x}
            x1="48"
            y1="24"
            x2={x}
            y2="67"
            stroke="var(--color-accent)"
            strokeWidth="0.7"
            opacity={x === 48 ? 0.55 : 0.22}
          />
        ))}
        <ellipse cx="48" cy="73" rx="42" ry="11" fill="#05080d" opacity="0.92" />
        <ellipse cx="48" cy="69" rx="38" ry="12" fill="#0b121b" stroke="#223047" strokeWidth="1.2" />
        <ellipse cx="48" cy="65" rx="29" ry="8" fill="#101825" stroke="var(--color-accent)" strokeWidth="0.9" opacity="0.9" />
        <ellipse cx="48" cy="63" rx="18" ry="4.6" fill="var(--color-accent)" opacity="0.3" />
        <ellipse cx="48" cy="62" rx="9" ry="2.8" fill="var(--color-accent)" opacity="0.8" />
        {[24, 36, 60, 72].map((x) => (
          <circle key={x} cx={x} cy="68" r="2" fill="var(--color-accent)" opacity="0.75" />
        ))}
        <path d="M15 75 H81 L74 83 H22 Z" fill="#111827" stroke="#2d3b53" strokeWidth="1" />
        <path d="M26 83 H70 L64 89 H32 Z" fill="#080d15" stroke="#223047" strokeWidth="0.9" />
      </svg>
    </div>
  );
}
