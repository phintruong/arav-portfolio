"use client";

import { useEffect, useState } from "react";
import { motion, useTransform } from "framer-motion";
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

  // Home-page handoff: the rail stays hidden while the hero is up, then fades +
  // settles into place the moment the hero scrolls past, so it's present as soon
  // as the feed begins. Off the home page (or under reduced motion) `progress`
  // is pinned to 1, so it just renders in place.
  const { progress, park } = useHeroHandoff();
  const y = useTransform(progress, [0, 1], [park, 0]);
  const opacity = useTransform(progress, [0, 0.55], [0, 1]);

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
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <motion.div
      style={{ y, opacity }}
      className="fixed left-6 top-1/2 z-30 hidden lg:block xl:left-10"
    >
    <aside className="relative h-[60vh] max-h-[560px] w-48 -translate-y-1/2">
      {/* header */}
      <p className="absolute -top-7 left-0 font-mono text-[9px] uppercase tracking-[0.35em] text-faint">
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
        const isPast = i <= active;
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => jump(n.id)}
            style={{ top: `${top}%` }}
            className="group absolute left-0 flex -translate-y-1/2 items-center gap-3 pr-2 text-left"
          >
            <span
              className="-ml-[3.5px] block h-2 w-2 rotate-45 border transition-all duration-300"
              style={{
                borderColor: isPast ? "var(--color-accent)" : "var(--color-faint)",
                background: isActive ? "var(--color-accent)" : "transparent",
                boxShadow: isActive ? "0 0 10px var(--color-accent)" : "none",
              }}
            />
            <span className="flex flex-col leading-tight">
              <span
                className={`max-w-[150px] truncate font-mono text-[10px] tracking-[0.2em] transition-colors ${
                  isActive ? "text-accent" : "text-faint"
                }`}
              >
                {n.label}
              </span>
              <span
                className={`max-w-[150px] truncate text-[10px] text-muted transition-opacity duration-300 ${
                  isActive ? "opacity-100" : "opacity-0 group-hover:opacity-70"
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
