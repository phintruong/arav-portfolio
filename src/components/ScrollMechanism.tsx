"use client";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";

/**
 * Scroll-driven rack-and-pinion assembly down the right edge (per Arav's
 * sketch): a vertical rack the page rides, two pinion gears meshing it, each
 * driving a connecting-rod piston, and a turbopump impeller spinning between
 * them. Everything is tied to scrollYProgress, so the machine cranks as the
 * page moves - it never drives the scroll itself. Steel/carbide hardware; the
 * left timeline rail is left alone. Shown on xl+ where the gutter is clear.
 */

const STEEL = "#8ea0bd";
const STEEL_DIM = "#5c6a83";
const REVS = 2.6; // pinion turns across the page (meshes the rack travel)

// crank-slider geometry (svg units), shared by both drive units
const GX = 52;
const GY = 65;
const CRANK = 10;
const ROD = 20;

export function ScrollMechanism() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const rackY = useTransform(scrollYProgress, (v) => -v * 360);
  const pinion = useTransform(scrollYProgress, (v) => v * REVS * 360);
  const turbo = useTransform(scrollYProgress, (v) => v * 6.2 * 360);
  const pistonX = useTransform(scrollYProgress, (v) => {
    const t = v * REVS * 2 * Math.PI;
    const s = CRANK * Math.sin(t);
    return GX + CRANK * Math.cos(t) + Math.sqrt(ROD * ROD - s * s);
  });
  const rodDeg = useTransform(scrollYProgress, (v) => {
    const t = v * REVS * 2 * Math.PI;
    const s = CRANK * Math.sin(t);
    return (Math.atan2(s, -Math.sqrt(ROD * ROD - s * s)) * 180) / Math.PI;
  });

  const mv = (m: MotionValue<number>) => (reduce ? undefined : m);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-0 top-0 z-[5] hidden h-screen w-[92px] overflow-hidden xl:block"
    >
      <Rack y={mv(rackY)} />
      <div className="absolute right-0 top-[12%]">
        <DriveUnit rot={mv(pinion)} pistonX={mv(pistonX)} rodDeg={mv(rodDeg)} />
      </div>
      <div className="absolute right-[18px] top-1/2 -translate-y-1/2">
        <Turbopump rot={mv(turbo)} />
      </div>
      <div className="absolute bottom-[12%] right-0">
        <DriveUnit rot={mv(pinion)} pistonX={mv(pistonX)} rodDeg={mv(rodDeg)} />
      </div>
    </div>
  );
}

/** The toothed rack the page rides; slides vertically with scroll. */
function Rack({ y }: { y?: MotionValue<number> }) {
  return (
    <motion.div
      className="absolute left-[16px] w-[12px] rounded-[2px] border border-[#03050a]"
      style={{
        top: "-60%",
        height: "220%",
        y,
        backgroundImage:
          "linear-gradient(180deg, var(--color-carbide), var(--color-carbide-deep))",
        boxShadow: "inset 0 0 0 1px rgba(140,168,215,0.10)",
      }}
    >
      {/* rack teeth on the right edge, facing the pinions */}
      <div
        className="absolute inset-y-0 right-[-3px] w-[4px]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(180deg, #2b3647 0 4px, transparent 4px 9px)",
        }}
      />
    </motion.div>
  );
}

/** A pinion gear meshing the rack, driving a connecting-rod piston. */
function DriveUnit({
  rot,
  pistonX,
  rodDeg,
}: {
  rot?: MotionValue<number>;
  pistonX?: MotionValue<number>;
  rodDeg?: MotionValue<number>;
}) {
  const teeth = Array.from({ length: 16 });
  return (
    <svg width="92" height="130" viewBox="0 0 92 130" fill="none">
      {/* cylinder housing the piston */}
      <rect x="54" y="55" width="34" height="20" rx="4" fill="#0d1116" stroke="#3a4a60" strokeWidth="1.1" />
      <rect x="57" y="58" width="28" height="14" rx="2" fill="#070a0e" stroke="#1c2330" strokeWidth="0.7" />

      {/* connecting rod - anchored at the piston, swinging to the crank pin */}
      <g transform={`translate(0 ${GY})`}>
        <motion.g
          style={
            pistonX && rodDeg
              ? { x: pistonX, rotate: rodDeg, transformBox: "fill-box", transformOrigin: "left center" }
              : { x: GX + CRANK + ROD, rotate: 180 }
          }
        >
          <rect x="0" y="-2" width={ROD} height="4" rx="2" fill="#2b3647" stroke={STEEL_DIM} strokeWidth="0.6" />
        </motion.g>
      </g>

      {/* piston head sliding in the cylinder */}
      <motion.g style={pistonX ? { x: pistonX } : { x: GX + CRANK + ROD }}>
        <rect x="-8" y="57" width="13" height="16" rx="2" fill="#222c3a" stroke={STEEL} strokeWidth="1.1" />
        <rect x="-8" y="61" width="13" height="1.4" fill="#0c1015" />
        <rect x="-8" y="68" width="13" height="1.4" fill="#0c1015" />
      </motion.g>

      {/* pinion gear */}
      <g transform={`translate(${GX} ${GY})`}>
        <motion.g style={rot ? { rotate: rot, transformBox: "fill-box", transformOrigin: "center" } : undefined}>
          {teeth.map((_, i) => (
            <rect
              key={i}
              x="-1.5"
              y="-26"
              width="3"
              height="6"
              rx="0.8"
              fill={STEEL_DIM}
              transform={`rotate(${(i * 360) / teeth.length})`}
            />
          ))}
          <circle r="21" fill="#161d28" stroke={STEEL_DIM} strokeWidth="1.4" />
          {[0, 60, 120].map((a) => (
            <rect key={a} x="-1.3" y="-14" width="2.6" height="28" rx="1" fill="#202a38" transform={`rotate(${a})`} />
          ))}
          <circle r="5.5" fill="#1b2433" stroke={STEEL} strokeWidth="1.1" />
          <circle r="1.5" fill={STEEL} />
          {/* crank pin */}
          <circle cx={CRANK} cy="0" r="3.4" fill="#2b3647" stroke={STEEL} strokeWidth="1.2" />
          <circle cx={CRANK} cy="0" r="1.2" fill={STEEL} />
        </motion.g>
      </g>
    </svg>
  );
}

/** Turbopump / compressor impeller spinning between the pinions. */
function Turbopump({ rot }: { rot?: MotionValue<number> }) {
  const blades = Array.from({ length: 11 });
  return (
    <svg width="62" height="62" viewBox="0 0 62 62" fill="none">
      {/* volute housing */}
      <circle cx="31" cy="31" r="28" fill="#0d1116" stroke="#3a4a60" strokeWidth="1.3" />
      <circle cx="31" cy="31" r="24" fill="#080b10" stroke="#1c2330" strokeWidth="0.8" />
      {/* inlet / outlet stubs */}
      <rect x="27" y="0" width="8" height="8" rx="2" fill="#11161d" stroke="#2a3550" strokeWidth="0.8" />
      <rect x="52" y="34" width="9" height="7" rx="2" fill="#11161d" stroke="#2a3550" strokeWidth="0.8" />
      {/* impeller */}
      <g transform="translate(31 31)">
        <motion.g style={rot ? { rotate: rot, transformBox: "fill-box", transformOrigin: "center" } : undefined}>
          {blades.map((_, i) => (
            <path
              key={i}
              d="M0 0 Q 9 -3 20 -2 Q 13 2 0 0 Z"
              fill="#202a38"
              stroke={STEEL_DIM}
              strokeWidth="0.5"
              transform={`rotate(${(i * 360) / blades.length})`}
            />
          ))}
          <circle r="6" fill="#1b2433" stroke={STEEL} strokeWidth="1.1" />
          <circle r="1.8" fill={STEEL} />
        </motion.g>
      </g>
    </svg>
  );
}
