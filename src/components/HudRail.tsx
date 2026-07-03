"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useHeroHandoff } from "@/lib/useHeroHandoff";

/**
 * Standalone left HUD rail for single-item pages (detail pages + About) that
 * don't render the multi-node TimelineRail. It reads as the same instrument:
 * a vertical track whose accent fill + marker track the page's own scroll
 * progress, so the left edge is alive and reacts to scroll like the home feed.
 *
 * Uses the same hero handoff as the timeline (`entryY`), so it's mounted below
 * the mini-hero and slides up into its resting position as the hero scrolls off.
 * Hidden below lg; the page reads fine without it.
 */
export function HudRail({ label = "File" }: { label?: string }) {
  const { scrollYProgress } = useScroll();
  const { entryY } = useHeroHandoff();

  // scroll-linked fill + marker
  const fill = useTransform(scrollYProgress, (v) => `${Math.max(0, Math.min(1, v)) * 100}%`);

  const ticks = [0, 25, 50, 75, 100];

  return (
    <motion.div
      style={{ y: entryY }}
      className="fixed left-6 top-1/2 z-30 hidden lg:block xl:left-10"
      aria-hidden
    >
      <aside className="relative h-[60vh] max-h-[560px] w-40 -translate-y-1/2">
        {/* header */}
        <p className="absolute -top-7 left-0 font-mono text-[9px] uppercase tracking-[0.35em] text-faint">
          ◦ {label}
        </p>

        {/* track */}
        <div className="absolute left-0 top-0 h-full w-px bg-line" />
        <motion.div
          className="absolute left-0 top-0 w-px bg-accent"
          style={{ height: fill, boxShadow: "0 0 8px var(--color-accent)" }}
        />

        {/* moving progress marker (delta) */}
        <motion.div className="absolute -left-[5px]" style={{ top: fill }}>
          <svg width="11" height="11" viewBox="0 0 11 11" className="-translate-y-1/2">
            <path d="M5.5 0 L11 9 L5.5 6.5 L0 9 Z" fill="var(--color-accent)" />
          </svg>
        </motion.div>

        {/* fixed graduation ticks */}
        {ticks.map((t) => (
          <div
            key={t}
            className="absolute left-0 flex -translate-y-1/2 items-center gap-3"
            style={{ top: `${t}%` }}
          >
            <span className="-ml-[3.5px] block h-2 w-2 rotate-45 border border-faint/70" />
            <span className="font-mono text-[9px] tracking-[0.2em] text-faint/70">
              {String(t).padStart(3, "0")}
            </span>
          </div>
        ))}

        {/* base readout */}
        <p className="absolute -bottom-7 left-0 font-mono text-[9px] uppercase tracking-[0.3em] text-faint/70">
          Scroll · Log
        </p>
      </aside>
    </motion.div>
  );
}
