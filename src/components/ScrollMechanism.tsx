"use client";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";

/**
 * Scroll-driven piston engine in the right gutter. As the page scrolls the
 * crank gear turns and the piston reciprocates in its cylinder - a scotch-yoke
 * linkage where both the crank angle and the piston stroke are tied to
 * scrollYProgress (pistonY = R * sin(theta)). So it reads like a machine
 * cranking the page along, not a scrollbar. Native scroll is untouched; this
 * only visualizes it. Steel/carbide hardware; the left timeline rail is left
 * alone. Shown on xl+ where the gutter is clear.
 */

const REVS = 5; // crank revolutions across the full page
const R = 13; // crank radius = piston stroke (user units)
const CY = 236; // crank centre y

const STEEL = "#8ea0bd";
const STEEL_DIM = "#5c6a83";

export function ScrollMechanism() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const crankRot = useTransform(scrollYProgress, (v) => v * REVS * 360);
  const pistonY = useTransform(
    scrollYProgress,
    (v) => R * Math.sin(v * REVS * Math.PI * 2),
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-1 top-1/2 z-[5] hidden -translate-y-1/2 xl:block"
    >
      {/* 1:1 so the linkage stays geometrically exact (no viewBox scaling) */}
      <svg width="60" height="272" viewBox="0 0 60 272" fill="none">
        <Frame />
        <Crank crankRot={reduce ? undefined : crankRot} />
        <Piston pistonY={reduce ? undefined : pistonY} />
        <Bolts />
      </svg>
    </div>
  );
}

/** Fixed structure: cylinder, guide rails, crank housing. */
function Frame() {
  return (
    <g>
      {/* piston guide rails */}
      <rect x="20" y="150" width="2" height="80" fill="#1b2330" stroke="#2a3550" strokeWidth="0.5" />
      <rect x="38" y="150" width="2" height="80" fill="#1b2330" stroke="#2a3550" strokeWidth="0.5" />
      {/* cylinder housing */}
      <rect x="15" y="36" width="30" height="120" rx="6" fill="#0d1116" stroke="#3a4a60" strokeWidth="1.2" />
      <rect x="18" y="40" width="24" height="112" rx="4" fill="#070a0e" stroke="#1c2330" strokeWidth="0.8" />
      {/* cap + intake / exhaust stubs */}
      <rect x="12" y="27" width="36" height="12" rx="3" fill="#11161d" stroke="#3a4a60" strokeWidth="1" />
      <rect x="5" y="55" width="11" height="6" rx="2" fill="#11161d" stroke="#2a3550" strokeWidth="0.8" />
      <rect x="44" y="55" width="11" height="6" rx="2" fill="#11161d" stroke="#2a3550" strokeWidth="0.8" />
      {/* crank case */}
      <rect x="5" y="210" width="50" height="52" rx="7" fill="#0d1116" stroke="#3a4a60" strokeWidth="1.2" />
      <circle cx="30" cy={CY} r="23" fill="#080b10" stroke="#1c2330" strokeWidth="0.8" />
    </g>
  );
}

/** Reciprocating assembly: piston head, rod, crosshead, scotch-yoke. */
function Piston({ pistonY }: { pistonY?: MotionValue<number> }) {
  return (
    <motion.g style={pistonY ? { y: pistonY } : undefined}>
      {/* piston head (slides in the cylinder, rest centre ~96) */}
      <rect x="20" y="82" width="20" height="28" rx="3" fill="#222c3a" stroke={STEEL} strokeWidth="1.2" />
      <rect x="20" y="89" width="20" height="1.6" fill="#0c1015" />
      <rect x="20" y="101" width="20" height="1.6" fill="#0c1015" />
      {/* rod */}
      <rect x="28" y="108" width="4" height="92" rx="2" fill="#2b3647" stroke={STEEL_DIM} strokeWidth="0.6" />
      {/* crosshead */}
      <rect x="23" y="196" width="14" height="9" rx="2" fill="#222c3a" stroke={STEEL_DIM} strokeWidth="0.8" />
      {/* scotch yoke - two bars + side rails frame the slot the pin rides in */}
      <rect x="10" y={CY - 9} width="40" height="4" rx="1.5" fill="#2b3647" stroke={STEEL_DIM} strokeWidth="0.6" />
      <rect x="10" y={CY + 5} width="40" height="4" rx="1.5" fill="#2b3647" stroke={STEEL_DIM} strokeWidth="0.6" />
      <rect x="10" y={CY - 9} width="4" height="18" rx="1" fill="#222c3a" stroke={STEEL_DIM} strokeWidth="0.6" />
      <rect x="46" y={CY - 9} width="4" height="18" rx="1" fill="#222c3a" stroke={STEEL_DIM} strokeWidth="0.6" />
    </motion.g>
  );
}

/** Rotating crank gear with the pin that drives the yoke. */
function Crank({ crankRot }: { crankRot?: MotionValue<number> }) {
  const teeth = Array.from({ length: 18 });
  return (
    <g transform={`translate(30 ${CY})`}>
      <motion.g
        style={
          crankRot
            ? { rotate: crankRot, transformBox: "fill-box", transformOrigin: "center" }
            : undefined
        }
      >
        {/* teeth (drawn around local centre, within the gear bbox) */}
        {teeth.map((_, i) => (
          <rect
            key={i}
            x="-1.5"
            y="-24.5"
            width="3"
            height="6"
            rx="0.8"
            fill={STEEL_DIM}
            transform={`rotate(${(i * 360) / teeth.length})`}
          />
        ))}
        {/* gear body + spokes + hub */}
        <circle r="20" fill="#161d28" stroke={STEEL_DIM} strokeWidth="1.5" />
        <circle r="13" fill="none" stroke="#243049" strokeWidth="1" />
        {[0, 60, 120].map((a) => (
          <rect key={a} x="-1.4" y="-13" width="2.8" height="26" rx="1" fill="#202a38" transform={`rotate(${a})`} />
        ))}
        <circle r="5.5" fill="#1b2433" stroke={STEEL} strokeWidth="1.2" />
        <circle r="1.6" fill={STEEL} />
        {/* crank pin (rides in the yoke slot, radius R from centre) */}
        <circle cx={R} cy="0" r="4" fill="#2b3647" stroke={STEEL} strokeWidth="1.4" />
        <circle cx={R} cy="0" r="1.5" fill={STEEL} />
      </motion.g>
    </g>
  );
}

/** Mounting bolts (bolted into the gutter) + a single status LED. */
function Bolts() {
  const bolt = (x: number, y: number, k: string) => (
    <g key={k}>
      <circle cx={x} cy={y} r="2.3" fill="#3a4658" />
      <circle cx={x} cy={y} r="2.3" fill="none" stroke="#0c1015" strokeWidth="0.8" />
    </g>
  );
  return (
    <g>
      {bolt(17, 33, "a")}
      {bolt(43, 33, "b")}
      {bolt(11, 216, "c")}
      {bolt(49, 216, "d")}
      {bolt(11, 256, "e")}
      {bolt(49, 256, "f")}
      {/* status LED - the only cyan in the assembly */}
      <circle cx="30" cy="266" r="3.5" fill="#4cc2ff" opacity="0.22" />
      <circle cx="30" cy="266" r="1.6" fill="#4cc2ff" />
    </g>
  );
}
