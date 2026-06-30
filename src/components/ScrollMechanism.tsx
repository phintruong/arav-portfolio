"use client";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";

/**
 * Scroll-driven rack-and-pinion assembly down the right gutter (per Arav's
 * sketch): a vertical toothed rack the page rides, two pinion gears meshing it,
 * each driving a big DIAGONAL connecting-rod piston, and a lateral
 * turbopump/volute in the middle that feeds the pistons through curved fuel
 * lines. Everything is tied to scrollYProgress, so the machine cranks as the
 * page moves - it never drives the scroll itself.
 *
 * Correctness notes (this is the part Arav scrutinises):
 *  - The pinion PITCH circle (radius R) is placed tangent to the rack tooth
 *    line, and tooth pitch is matched: rack pitch === 2πR / TEETH. So the teeth
 *    actually interleave.
 *  - The pinion rotation is DERIVED from rack travel: angle = travel / R. The
 *    gear rolls on the rack with zero slip, which also makes the spin speed
 *    track the scroll speed exactly.
 *  - The turbopump is centred away from the rack and never meshes it; it is a
 *    volute pump with a spinning impeller, linked to the pistons by fuel lines.
 *
 * Lives in the right gutter only where there is real blank space for it (2xl+),
 * sized to the gutter so it never overlaps the centred content column.
 *
 * Geometry below was dialled in against Arav's sketch with the live tuner.
 */

const STEEL = "#8ea0bd";
const STEEL_DIM = "#5c6a83";
const ACCENT = "#4cc2ff";

// ── unified SVG geometry (user units) ──────────────────────────────
const AW = 168; // assembly width (fits inside the 2xl gutter without clipping)
const AH = 560; // assembly height (vertically centred in the viewport)

const RACK_BAR_X = 2; // rack bar left edge
const RACK_BAR_W = 12; // rack bar width
const RACK_TOOTH_D = 9; // how far rack teeth protrude toward the pinions
const TEETH = 11; // tooth count (sets the rack pitch via 2πR/TEETH)
const R = 30; // pinion pitch radius  ->  rack pitch = 2πR/TEETH
const RACK_PITCH = (2 * Math.PI * R) / TEETH; // keep rack + pinion in step
const TOOTH = 7; // pinion tooth depth (long teeth read clearly at small size)

const PINION_X = 54; // wheel centre x (depth of mesh into the rack)
const PINION_TOP_Y = 74;
const PINION_BOT_Y = 486;

const CRANK = 12; // crank-pin radius on the pinion
const ROD = 58; // connecting-rod length (long -> piston reaches outward)
const THETA_TOP = -34; // piston axis: up-and-out
const THETA_BOT = 34; // piston axis: down-and-out

const TRAVEL = 820; // rack px travel across the whole page (== gear roll arc)

const TURBO = { x: 125, y: 280 }; // lateral volute, clear of the rack

// whole-assembly nudge to seat it in the gutter against the sketch
const OFFSET_X = 19;
const OFFSET_Y = 16;

const rad = (d: number) => (d * Math.PI) / 180;

export function ScrollMechanism() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  // Under reduced motion freeze everything (no scroll-linked transforms).
  const D = reduce ? 0 : TRAVEL;

  const rackY = useTransform(scrollYProgress, (v) => -v * D);
  const gearDeg = useTransform(scrollYProgress, (v) => ((v * D) / R) * (180 / Math.PI));
  const turbo = useTransform(scrollYProgress, (v) => (reduce ? 0 : v * 5.4 * 360));
  const flow = useTransform(scrollYProgress, (v) => (reduce ? 0 : -v * 240));

  // crank angle for each drive (rolls with the gear, offset by the piston axis)
  const aTop = useTransform(scrollYProgress, (v) => (v * D) / R - rad(THETA_TOP));
  const aBot = useTransform(scrollYProgress, (v) => (v * D) / R - rad(THETA_BOT));

  // When D === 0 (reduced motion) every transform above is constant, so the
  // whole assembly renders as a single static frame - no scroll-linked motion.
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-0 top-0 z-40 hidden h-screen overflow-hidden 2xl:block"
      style={{ width: "calc((100vw - 1184px) / 2)" }}
    >
      <div
        className="relative mx-auto h-full"
        style={{ width: AW, transform: `translateX(${OFFSET_X}px)` }}
      >
        {/* toothed rack - full height, slides with scroll, sits behind the gears */}
        <Rack y={rackY} />

        {/* the gear + piston + turbopump assembly, vertically centred */}
        <svg
          className="absolute left-0 -translate-y-1/2"
          style={{ top: `calc(50% + ${OFFSET_Y}px)` }}
          width={AW}
          height={AH}
          viewBox={`0 0 ${AW} ${AH}`}
          fill="none"
        >
          <FuelLines flow={flow} />
          <Drive cx={PINION_X} cy={PINION_TOP_Y} theta={THETA_TOP} gearDeg={gearDeg} a={aTop} />
          <Drive cx={PINION_X} cy={PINION_BOT_Y} theta={THETA_BOT} gearDeg={gearDeg} a={aBot} />
          <Turbopump rot={turbo} />
        </svg>
      </div>
    </div>
  );
}

/** The toothed rack the page rides. Teeth on the right edge face the pinions. */
function Rack({ y }: { y: MotionValue<number> }) {
  return (
    <motion.div
      className="absolute rounded-[2px] border border-[#03050a]"
      style={{
        left: RACK_BAR_X,
        width: RACK_BAR_W,
        top: "-60%",
        height: "260%",
        y,
        backgroundImage:
          "linear-gradient(180deg, var(--color-carbide), var(--color-carbide-deep))",
        boxShadow: "inset 0 0 0 1px rgba(140,168,215,0.10)",
      }}
    >
      {/* gear-rack teeth: solid rectangular teeth protruding toward the pinions,
          one per pitch so they interleave with the pinion teeth */}
      <div
        className="absolute inset-y-0"
        style={{
          right: -RACK_TOOTH_D,
          width: RACK_TOOTH_D,
          backgroundImage: `repeating-linear-gradient(180deg, #5a6b85 0 ${
            RACK_PITCH / 2
          }px, transparent ${RACK_PITCH / 2}px ${RACK_PITCH}px)`,
          boxShadow: "inset 1px 0 0 rgba(0,0,0,0.5)",
        }}
      />
    </motion.div>
  );
}

/** A pinion meshing the rack, driving a big diagonal connecting-rod piston. */
function Drive({
  cx,
  cy,
  theta,
  gearDeg,
  a,
}: {
  cx: number;
  cy: number;
  theta: number;
  gearDeg: MotionValue<number>;
  a: MotionValue<number>;
}) {
  // crank pin + piston positions in the theta-rotated drive frame
  const pinX = useTransform(a, (v) => CRANK * Math.cos(v));
  const pinY = useTransform(a, (v) => CRANK * Math.sin(v));
  const pistonX = useTransform(
    a,
    (v) => CRANK * Math.cos(v) + Math.sqrt(ROD * ROD - (CRANK * Math.sin(v)) ** 2),
  );
  // same crank pin, expressed in the world frame so it lands on the spinning
  // gear (pin world angle === gear angle, by construction)
  const crankX = useTransform(gearDeg, (g) => CRANK * Math.cos(rad(g)));
  const crankY = useTransform(gearDeg, (g) => CRANK * Math.sin(rad(g)));

  const teeth = Array.from({ length: TEETH });

  return (
    <g transform={`translate(${cx} ${cy})`}>
      {/* ── piston train, laid out along the diagonal piston axis ── */}
      <g transform={`rotate(${theta})`}>
        {/* cylinder housing (bigger) */}
        <rect x={36} y={-15} width={46} height={30} rx={5} fill="#0d1116" stroke="#3a4a60" strokeWidth={1.2} />
        <rect x={40} y={-11} width={38} height={22} rx={3} fill="#070a0e" stroke="#1c2330" strokeWidth={0.8} />
        {/* fuel inlet port on the cylinder head (where a fuel line lands) */}
        <circle cx={80} cy={0} r={3.2} fill="#11161d" stroke={ACCENT} strokeWidth={0.8} opacity={0.8} />

        {/* connecting rod: pin -> piston (rigid length ROD) */}
        <motion.line x1={pinX} y1={pinY} x2={pistonX} y2={0} stroke="#2b3647" strokeWidth={6} strokeLinecap="round" />
        <motion.line x1={pinX} y1={pinY} x2={pistonX} y2={0} stroke={STEEL_DIM} strokeWidth={1.4} strokeLinecap="round" opacity={0.7} />

        {/* piston head sliding in the cylinder (bigger) */}
        <motion.g style={{ x: pistonX }}>
          <rect x={-9} y={-13} width={17} height={26} rx={3} fill="#222c3a" stroke={STEEL} strokeWidth={1.2} />
          <rect x={-9} y={-8} width={17} height={1.6} fill="#0c1015" />
          <rect x={-9} y={6} width={17} height={1.6} fill="#0c1015" />
        </motion.g>
      </g>

      {/* ── pinion gear (rotation derived from rack travel -> true rolling) ── */}
      <motion.g style={{ rotate: gearDeg, transformBox: "fill-box", transformOrigin: "center" }}>
        {teeth.map((_, i) => (
          <rect
            key={i}
            x={-1.7}
            y={-(R + TOOTH)}
            width={3.4}
            height={TOOTH * 2}
            rx={0.9}
            fill={STEEL_DIM}
            transform={`rotate(${(i * 360) / TEETH})`}
          />
        ))}
        <circle r={R - 2.5} fill="#161d28" stroke={STEEL_DIM} strokeWidth={1.5} />
        {[0, 60, 120].map((d) => (
          <rect key={d} x={-1.4} y={-(R - 6)} width={2.8} height={(R - 6) * 2} rx={1} fill="#202a38" transform={`rotate(${d})`} />
        ))}
        <circle r={6} fill="#1b2433" stroke={STEEL} strokeWidth={1.2} />
        <circle r={1.7} fill={STEEL} />
      </motion.g>

      {/* crank pin (sits on the gear, anchors the rod) */}
      <motion.circle cx={crankX} cy={crankY} r={3.6} fill="#2b3647" stroke={STEEL} strokeWidth={1.2} />
    </g>
  );
}

/** Curved fuel lines from the turbopump volute out to each piston cylinder. */
function FuelLines({ flow }: { flow?: MotionValue<number> }) {
  // landing points near each cylinder head (theta-rotated, distance ~80 + head)
  const top = headPoint(PINION_TOP_Y, THETA_TOP);
  const bot = headPoint(PINION_BOT_Y, THETA_BOT);
  const ox = TURBO.x - 16; // outlet throat
  return (
    <g>
      {[
        { d: `M ${ox} ${TURBO.y - 10} C ${ox - 18} ${TURBO.y - 70}, ${top.x - 30} ${top.y + 46}, ${top.x} ${top.y}` },
        { d: `M ${ox} ${TURBO.y + 10} C ${ox - 18} ${TURBO.y + 70}, ${bot.x - 30} ${bot.y - 46}, ${bot.x} ${bot.y}` },
      ].map((l, i) => (
        <g key={i}>
          {/* tube body */}
          <path d={l.d} stroke="#172230" strokeWidth={5.5} strokeLinecap="round" />
          {/* flowing propellant */}
          <motion.path
            d={l.d}
            stroke={ACCENT}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.6}
            strokeDasharray="3 9"
            style={flow ? { strokeDashoffset: flow } : undefined}
          />
        </g>
      ))}
    </g>
  );
}

function headPoint(cy: number, theta: number) {
  const dist = 80; // cylinder head distance along the piston axis
  return {
    x: PINION_X + dist * Math.cos(rad(theta)),
    y: cy + dist * Math.sin(rad(theta)),
  };
}

/** Lateral turbopump / volute - spins, fed independently of the rack. */
function Turbopump({ rot }: { rot?: MotionValue<number> }) {
  const blades = Array.from({ length: 9 });
  const { x, y } = TURBO;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* volute casing (snail) - a circle that swells into a tangential throat */}
      <path
        d="M -2 -26 A 26 26 0 1 1 -22 14 L -34 8 L -16 -2"
        fill="#0d1116"
        stroke="#3a4a60"
        strokeWidth={1.3}
      />
      <circle r={22} fill="#080b10" stroke="#1c2330" strokeWidth={0.8} />
      {/* axial inlet eye (lateral view -> ellipse) */}
      <ellipse cx={0} cy={-26} rx={5} ry={3} fill="#11161d" stroke="#2a3550" strokeWidth={0.8} />

      {/* impeller (curved blades) - a pump wheel, NOT a toothed gear */}
      <motion.g style={rot ? { rotate: rot, transformBox: "fill-box", transformOrigin: "center" } : undefined}>
        {blades.map((_, i) => (
          <path
            key={i}
            d="M0 0 Q 8 -3 18 -1 Q 11 2 0 0 Z"
            fill="#202a38"
            stroke={STEEL_DIM}
            strokeWidth={0.5}
            transform={`rotate(${(i * 360) / blades.length})`}
          />
        ))}
        <circle r={5.5} fill="#1b2433" stroke={STEEL} strokeWidth={1.1} />
        <circle r={1.6} fill={STEEL} />
      </motion.g>
    </g>
  );
}
