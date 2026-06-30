"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

/**
 * Scroll-linked rack-and-pinion on the right gutter. As the page scrolls, a
 * machined carriage drives DOWN a toothed rack and the pinion rolls with it -
 * so it reads like a mechanism is moving the page. Native scroll is untouched
 * (this only visualizes scrollYProgress); it never pins or hijacks anything.
 *
 * Hardware is steel/carbide (neutral); electric-cyan is reserved for the live
 * "drive" signal (the progress fill + carriage emitter), matching the rule that
 * cyan = projected/active light only. Shown on xl+ where the gutter is clear;
 * the left timeline rail stays exactly as-is.
 */

const CARRIAGE_H = 36; // px
const PINION_CIRC = 2 * Math.PI * 10; // visual pinion radius ~10px

export function ScrollMechanism() {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [trackH, setTrackH] = useState(0);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setTrackH(el.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const range = Math.max(0, trackH - CARRIAGE_H);
  // useTransform re-evaluates as `range` changes across renders (resize-safe).
  const y = useTransform(scrollYProgress, [0, 1], [0, range]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, (range / PINION_CIRC) * 360]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-24 right-3 top-24 z-[5] hidden w-[36px] xl:block"
    >
      <div ref={trackRef} className="relative h-full w-full">
        <Rack />

        {/* live drive fill - the only cyan in the assembly */}
        <motion.div
          className="absolute left-1/2 top-0 w-[12px] origin-top rounded-[2px]"
          style={{
            x: "-50%",
            height: "100%",
            scaleY: reduce ? 0.08 : scrollYProgress,
            background:
              "linear-gradient(180deg, rgba(76,194,255,0) 0%, rgba(76,194,255,0.10) 55%, rgba(76,194,255,0.55) 100%)",
            boxShadow: "0 0 12px rgba(76,194,255,0.35)",
          }}
        />

        <EndCap edge="top" />
        <EndCap edge="bottom" />

        {/* travelling carriage + rolling pinion */}
        <motion.div
          className="absolute left-1/2 top-0"
          style={reduce ? { x: "-50%", y: 8 } : { x: "-50%", y }}
        >
          <div
            className="carbide relative grid h-[36px] w-[30px] place-items-center rounded-[3px]"
            style={{
              boxShadow:
                "0 3px 12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(140,168,215,0.22)",
            }}
          >
            <span className="rivet absolute left-[3px] top-[3px]" />
            <span className="rivet absolute right-[3px] top-[3px]" />
            <span className="rivet absolute bottom-[3px] left-[3px]" />
            <span className="rivet absolute bottom-[3px] right-[3px]" />
            {/* faint cyan emitter under the powered part */}
            <span
              className="pointer-events-none absolute -bottom-2 left-1/2 h-3 w-6 -translate-x-1/2 rounded-[100%]"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(76,194,255,0.4), transparent 70%)",
              }}
            />
            <motion.div style={reduce ? undefined : { rotate }}>
              <Pinion />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* etched axis label */}
      <span className="absolute -left-[18px] top-1/2 -translate-y-1/2 rotate-90 font-mono text-[8px] uppercase tracking-[0.45em] text-faint/50">
        Drive
      </span>
    </div>
  );
}

/** Toothed carbide rack with station ticks. */
function Rack() {
  return (
    <div
      className="absolute inset-y-1 left-1/2 w-[12px] -translate-x-1/2 rounded-[2px] border border-[#03050a]"
      style={{
        backgroundImage:
          "linear-gradient(180deg, var(--color-carbide), var(--color-carbide-deep))",
        boxShadow:
          "inset 0 1px 0 rgba(140,168,215,0.16), inset 0 -2px 8px rgba(0,0,0,0.7)",
      }}
    >
      {/* rack teeth */}
      <div
        className="absolute inset-0 rounded-[2px] opacity-70"
        style={{
          backgroundImage:
            "repeating-linear-gradient(180deg, rgba(150,178,215,0.18) 0 1px, transparent 1px 6px)",
        }}
      />
      {/* station ticks */}
      {[0, 25, 50, 75, 100].map((t) => (
        <span
          key={t}
          className="absolute left-1/2 h-px w-[20px] -translate-x-1/2"
          style={{ top: `${t}%`, background: "rgba(150,178,215,0.16)" }}
        />
      ))}
    </div>
  );
}

/** Carbide bracket capping each end of the rack, bolted down. */
function EndCap({ edge }: { edge: "top" | "bottom" }) {
  return (
    <div
      className="carbide absolute left-1/2 h-[10px] w-[24px] -translate-x-1/2 rounded-[2px]"
      style={edge === "top" ? { top: -2 } : { bottom: -2 }}
    >
      <span className="rivet absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
}

/** Steel pinion gear (hardware tone, not cyan). */
function Pinion() {
  const steel = "#8ea0bd";
  return (
    <svg width="20" height="20" viewBox="0 0 40 40" fill="none">
      {Array.from({ length: 8 }).map((_, i) => (
        <rect
          key={i}
          x="18.2"
          y="2.5"
          width="3.6"
          height="6"
          rx="1"
          fill={steel}
          transform={`rotate(${i * 45} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="10.5" fill="#10151d" stroke={steel} strokeWidth="2.4" />
      <circle cx="20" cy="20" r="3" fill={steel} />
    </svg>
  );
}
