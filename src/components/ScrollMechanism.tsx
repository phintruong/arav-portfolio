"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useAnimationFrame,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { useHeroHandoff } from "@/lib/useHeroHandoff";

/**
 * Scroll-driven rack-and-pinion assembly down the right gutter (per Arav's
 * sketch): a vertical toothed rack the page rides, two pinion gears meshing it,
 * each driving a big DIAGONAL connecting-rod piston, and a VERTICAL
 * turbopump/volute in the middle whose discharge leaves the BOTTOM and splits
 * up to the top piston + down to the bottom piston. Everything is tied to the
 * scroll position, so the machine cranks as the page moves - it never drives
 * the scroll itself.
 *
 * Correctness notes (this is the part Arav scrutinises):
 *  - The pinion PITCH circle (radius R) is placed tangent to the rack tooth
 *    line, and tooth pitch is matched: rack pitch === 2πR / TEETH. So the teeth
 *    actually interleave.
 *  - The rack now tracks scroll 1:1 (attached to the page): the toothed strip
 *    scrolls a pixel for every pixel of scroll, and the pinion rotation is
 *    DERIVED from that same travel (angle = travel / R) so the gear rolls on
 *    the rack with zero slip - spin speed tracks scroll speed exactly.
 *  - The turbopump is a vertical volute: inducer/inlet on top, ribbed body,
 *    discharge manifold at the bottom feeding both pistons. Its impeller and the
 *    propellant both idle-creep when still and speed up while you scroll (a
 *    running pump keeps pumping), independent of the meshing gears.
 *
 * Home-page handoff (see useHeroHandoff): the whole assembly is mounted below
 * the hero and scrolls up into its fixed gutter position as the viewport reaches
 * the feed. The gears only engage once the assembly is seated. Off the home
 * page it behaves as an always-seated fixture.
 *
 * Lives in the right gutter only where there is real blank space for it (2xl+),
 * sized to the gutter so it never overlaps the centred content column.
 */

const STEEL = "#8ea0bd";
const STEEL_DIM = "#5c6a83";
const ACCENT = "#4cc2ff";
const MOUNT = "#0a0f16";
const MOUNT_EDGE = "#2f3d52";

// ── unified SVG geometry (user units) ──────────────────────────────
const AW = 168; // assembly width (fits inside the 2xl gutter without clipping)
const AH = 700; // assembly height (vertically centred in the viewport)

const RACK_BAR_X = 2; // rack bar left edge
const RACK_BAR_W = 12; // rack bar width
const RACK_TOOTH_D = 9; // how far rack teeth protrude toward the pinions
const TEETH = 11; // tooth count (sets the rack pitch via 2πR/TEETH)
const R = 34; // pinion pitch radius  ->  rack pitch = 2πR/TEETH
const RACK_PITCH = (2 * Math.PI * R) / TEETH; // keep rack + pinion in step
const TOOTH = 8; // pinion tooth depth (long teeth read clearly at small size)
const PINION_CLEARANCE = R + TOOTH;

const PINION_X = 58; // wheel centre x (depth of mesh into the rack)
const PINION_TOP_Y = PINION_CLEARANCE; // spaced further apart vertically per the sketch
const PINION_BOT_Y = AH - PINION_CLEARANCE;

const CRANK = 12; // crank-pin radius on the pinion
const ROD = 58; // connecting-rod length (long -> piston reaches outward)
const THETA_TOP = -34; // piston axis: up-and-out
const THETA_BOT = 34; // piston axis: down-and-out

const TURBO = { x: 118, y: AH / 2 }; // vertical volute, centred between the pistons
const TURBO_HALF = 52; // half body height
const MANIFOLD_Y = TURBO.y + TURBO_HALF + 12; // bottom discharge manifold

// idle-vs-scroll rates for the pump (A3 / B3): slow creep when still, faster
// while scrolling. Spin is in degrees; flow is a stroke-dash offset in px.
const IDLE_DPS = 38; // impeller idle spin (deg / second)
const SCROLL_DPP = 1.8; // extra impeller spin (deg / px scrolled)
const IDLE_FLOW = 9; // propellant idle march (px / second)
const FLOW_PP = 0.55; // extra propellant march (px / px scrolled)

const rad = (d: number) => (d * Math.PI) / 180;

export function ScrollMechanism() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const { gated, seat, entryY } = useHeroHandoff();

  // Rack travel in px. Reduced motion freezes it. On the home page the gears
  // only start rolling once the hero is scrolled past the seat point; before
  // that, the whole assembly is still traveling up from below the hero.
  // Elsewhere, the rack tracks scroll from 0.
  const travel = useTransform(scrollY, (v) => {
    if (reduce) return 0;
    return gated ? Math.max(0, v - seat) : v;
  });

  // Rack scrolls 1:1 (teeth strip offset), pinion angle derived from it.
  // backgroundPositionY needs an explicit unit, so emit a px string.
  const teethOffset = useTransform(travel, (v) => `${-v}px`);
  const gearDeg = useTransform(travel, (v) => (v / R) * (180 / Math.PI));
  const aTop = useTransform(travel, (v) => v / R - rad(THETA_TOP));
  const aBot = useTransform(travel, (v) => v / R - rad(THETA_BOT));

  // Pump impeller + propellant: idle creep plus a scroll-proportional burst,
  // accumulated per frame so it never reverses and never fully stops (unless
  // reduced motion, where it holds a static frame).
  const spin = useMotionValue(0);
  const flow = useMotionValue(0);
  const lastScroll = useRef(0);
  const [pageHeight, setPageHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  useEffect(() => {
    const measure = () => {
      setPageHeight(document.documentElement.scrollHeight);
      setViewportHeight(window.innerHeight);
    };
    measure();
    window.addEventListener("resize", measure);
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(document.body);
    return () => {
      window.removeEventListener("resize", measure);
      resizeObserver.disconnect();
    };
  }, []);

  const bottomRackY = useTransform(scrollY, (v) => {
    if (!pageHeight || !viewportHeight) return viewportHeight + 96;
    return pageHeight - v - 48;
  });

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const sy = scrollY.get();
    const dScroll = Math.abs(sy - lastScroll.current);
    lastScroll.current = sy;
    const dt = delta / 1000;
    spin.set(spin.get() + IDLE_DPS * dt + dScroll * SCROLL_DPP);
    // negative offset marches the dashes turbine -> piston (outward)
    flow.set(flow.get() - (IDLE_FLOW * dt + dScroll * FLOW_PP));
  });

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-0 top-0 z-40 hidden h-screen overflow-hidden 2xl:block"
      style={{ width: "calc((100vw - 1184px) / 2)" }}
    >
      <div
        className="absolute right-0 top-0 h-full"
        style={{ width: AW }}
      >
        {/* home handoff wrapper - mounted below the hero, then scrolled into view */}
        <motion.div className="absolute inset-0" style={{ y: entryY }}>
          {/* fixed structure behind the rack and moving gear train */}
          <svg
            className="absolute left-0 -translate-y-1/2 overflow-visible"
            style={{ top: `calc(50% + 16px)` }}
            width={AW}
            height={AH}
            viewBox={`0 0 ${AW} ${AH}`}
            fill="none"
            overflow="visible"
          >
            <FixedMounts />
          </svg>

          {/* toothed rack - static guide rail; the teeth scroll 1:1 with the page */}
          <Rack offset={teethOffset} bottomClampY={bottomRackY} />

          {/* the gear + piston + turbopump assembly, vertically centred */}
          <svg
            className="absolute left-0 -translate-y-1/2 overflow-visible"
            style={{ top: `calc(50% + 16px)` }}
            width={AW}
            height={AH}
            viewBox={`0 0 ${AW} ${AH}`}
            fill="none"
            overflow="visible"
          >
            <SupplyLines flow={flow} />
            <FuelLines flow={flow} />
            <Drive cx={PINION_X} cy={PINION_TOP_Y} theta={THETA_TOP} gearDeg={gearDeg} a={aTop} />
            <Drive cx={PINION_X} cy={PINION_BOT_Y} theta={THETA_BOT} gearDeg={gearDeg} a={aBot} />
            <Turbopump spin={spin} />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}

/** The toothed rack the page rides. A static guide rail whose tooth strip
 *  scrolls 1:1 with the page (via background offset) so it reads as bolted to
 *  the content, while tiling infinitely so it never runs out on long pages. */
function Rack({
  offset,
  bottomClampY,
}: {
  offset: MotionValue<string>;
  bottomClampY: MotionValue<number>;
}) {
  return (
    <div
      className="absolute rounded-[2px] border border-[#03050a]"
      style={{
        left: RACK_BAR_X,
        width: RACK_BAR_W,
        top: 0,
        height: "100%",
        backgroundImage:
          "linear-gradient(180deg, var(--color-carbide), var(--color-carbide-deep))",
        boxShadow: "inset 0 0 0 1px rgba(140,168,215,0.10)",
      }}
    >
      {/* gear-rack teeth: one solid tooth per pitch, protruding toward the
          pinions; the pattern scrolls with the page so the rack "moves" */}
      <motion.div
        className="absolute inset-y-0"
        style={{
          right: -RACK_TOOTH_D,
          width: RACK_TOOTH_D,
          backgroundImage: `repeating-linear-gradient(180deg, #5a6b85 0 ${
            RACK_PITCH / 2
          }px, transparent ${RACK_PITCH / 2}px ${RACK_PITCH}px)`,
          backgroundPositionY: offset,
          boxShadow: "inset 1px 0 0 rgba(0,0,0,0.5)",
        }}
      />
      <RackEndClamp position="top" />
      <RackEndClamp position="bottom" y={bottomClampY} />
    </div>
  );
}

function RackEndClamp({
  position,
  y,
}: {
  position: "top" | "bottom";
  y?: MotionValue<number>;
}) {
  const anchorClass = position === "top" ? "top-0" : "top-0";
  const content = <RackTruss position={position} />;

  if (position === "bottom") {
    return (
      <motion.span
        aria-hidden
        className={`pointer-events-none absolute left-0 ${anchorClass} z-10 block h-14 w-[178px]`}
        style={{ y: y ?? 0 }}
      >
        {content}
      </motion.span>
    );
  }

  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute left-0 ${anchorClass} z-10 block h-14 w-[178px]`}
    >
      {content}
    </span>
  );
}

function RackTruss({ position }: { position: "top" | "bottom" }) {
  const isBottom = position === "bottom";
  const topY = isBottom ? 26 : 10;
  const bottomY = isBottom ? 44 : 28;
  const capY = isBottom ? 14 : 0;
  const endY = isBottom ? 20 : 4;
  const posts = [18, 54, 90, 126, 166];
  const diagonals = [
    [18, topY, 54, bottomY],
    [54, bottomY, 90, topY],
    [90, topY, 126, bottomY],
    [126, bottomY, 166, topY],
  ];

  return (
    <svg className="h-full w-full overflow-visible" viewBox="-10 0 188 56" fill="none">
      <rect
        x={-8}
        y={capY}
        width={28}
        height={38}
        rx={3}
        fill="#182235"
        stroke="#03050a"
        strokeWidth={1}
      />
      <rect
        x={154}
        y={endY}
        width={22}
        height={30}
        rx={3}
        fill="#101825"
        stroke="#2b3950"
        strokeWidth={1}
      />

      <path d={`M 18 ${topY} H 166 M 18 ${bottomY} H 166`} stroke="#40506a" strokeWidth={2.2} strokeLinecap="round" />
      {posts.map((x) => (
        <line key={x} x1={x} y1={topY} x2={x} y2={bottomY} stroke="#263247" strokeWidth={1.4} />
      ))}
      {diagonals.map(([x1, y1, x2, y2]) => (
        <line
          key={`${x1}-${x2}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#31415a"
          strokeWidth={1.5}
        />
      ))}

      {[4, 13].map((x) => (
        <circle key={x} cx={x} cy={isBottom ? 34 : 18} r={1.7} fill="#71839d" stroke="#020409" strokeWidth={0.6} />
      ))}
      {[162, 170].map((x) => (
        <circle key={x} cx={x} cy={isBottom ? 35 : 19} r={1.6} fill="#71839d" stroke="#020409" strokeWidth={0.6} />
      ))}
    </svg>
  );
}

function FixedMounts() {
  const drives = [
    { cy: PINION_TOP_Y, theta: THETA_TOP },
    { cy: PINION_BOT_Y, theta: THETA_BOT },
  ];

  return (
    <g>
      <RightEdgeAnchor />

      {/* background datum rails: faint, fixed structure behind the machine */}
      <rect
        x={74}
        y={8}
        width={122}
        height={AH - 16}
        rx={7}
        fill="#05080d"
        stroke="#182235"
        strokeWidth={0.8}
        opacity={0.34}
      />
      <line x1={136} y1={18} x2={136} y2={AH - 18} stroke="#263247" strokeWidth={1.1} />
      <line x1={154} y1={18} x2={154} y2={AH - 18} stroke="#263247" strokeWidth={1.1} />
      {[40, 140, 240, AH - 240, AH - 140, AH - 40].map((y) => (
        <g key={y}>
          <line x1={96} y1={y} x2={194} y2={y} stroke="#141d2b" strokeWidth={2.4} />
          <Bolt x={150} y={y} r={1.6} />
          <Bolt x={166} y={y} r={1.6} />
        </g>
      ))}

      {[PINION_TOP_Y, TURBO.y, PINION_BOT_Y].map((y) => (
        <g key={y}>
          <rect x={138} y={y - 5} width={70} height={10} rx={2} fill="#101825" stroke="#2b3950" strokeWidth={0.8} />
          <line x1={142} y1={y} x2={208} y2={y} stroke="#42526a" strokeWidth={1.1} />
          <Bolt x={150} y={y} r={1.5} />
          <Bolt x={166} y={y} r={1.5} />
        </g>
      ))}

      {drives.map((drive) => (
        <DriveMount key={drive.cy} cy={drive.cy} theta={drive.theta} />
      ))}

      {/* pump backplate */}
      <rect
        x={TURBO.x - 35}
        y={TURBO.y - TURBO_HALF - 29}
        width={70}
        height={TURBO_HALF * 2 + 61}
        rx={7}
        fill={MOUNT}
        stroke={MOUNT_EDGE}
        strokeWidth={1}
        opacity={0.9}
      />
      <rect
        x={TURBO.x - 27}
        y={TURBO.y - TURBO_HALF - 20}
        width={54}
        height={TURBO_HALF * 2 + 43}
        rx={5}
        fill="#060a10"
        stroke="#172234"
        strokeWidth={0.8}
      />
      {[
        [TURBO.x - 25, TURBO.y - TURBO_HALF - 18],
        [TURBO.x + 25, TURBO.y - TURBO_HALF - 18],
        [TURBO.x - 25, TURBO.y + TURBO_HALF + 20],
        [TURBO.x + 25, TURBO.y + TURBO_HALF + 20],
      ].map(([x, y]) => (
        <Bolt key={`${x}-${y}`} x={x} y={y} r={2} />
      ))}
    </g>
  );
}

function RightEdgeAnchor() {
  return (
    <g>
      <rect
        x={150}
        y={-36}
        width={74}
        height={AH + 72}
        rx={4}
        fill="#070b11"
        stroke="#25344b"
        strokeWidth={1.1}
      />
      <rect
        x={158}
        y={-28}
        width={17}
        height={AH + 56}
        rx={2}
        fill="#111827"
        stroke="#40506a"
        strokeWidth={0.8}
      />
      {[-10, 70, 150, 230, 330, 410, 490, 570].map((y) => (
        <g key={y}>
          <line x1={150} y1={y} x2={224} y2={y} stroke="#151f2f" strokeWidth={3} />
          <Bolt x={162} y={y} r={1.6} />
        </g>
      ))}
      <text
        x={181}
        y={22}
        fill="#56627a"
        fontSize={6}
        letterSpacing={1.5}
        transform="rotate(90 181 22)"
      >
        BULKHEAD
      </text>
    </g>
  );
}

function DriveMount({ cy, theta }: { cy: number; theta: number }) {
  return (
    <g transform={`translate(${PINION_X} ${cy})`}>
      {/* pinion bearing block, kept quiet so the rack mesh stays readable */}
      <rect
        x={-25}
        y={-37}
        width={68}
        height={74}
        rx={8}
        fill={MOUNT}
        stroke={MOUNT_EDGE}
        strokeWidth={1.1}
        opacity={0.72}
      />
      <circle r={R + 8} fill="#070b11" stroke="#1f2a3b" strokeWidth={1} opacity={0.72} />
      {[
        [34, -27],
        [34, 27],
      ].map(([x, y]) => (
        <Bolt key={`${x}-${y}`} x={x} y={y} />
      ))}

      {/* cylinder saddle and clamp rails, aligned with the piston axis */}
      <g transform={`rotate(${theta})`}>
        <rect x={20} y={-5} width={20} height={10} rx={2} fill="#101825" stroke="#263247" strokeWidth={0.8} />
        <rect
          x={31}
          y={-24}
          width={58}
          height={48}
          rx={6}
          fill={MOUNT}
          stroke={MOUNT_EDGE}
          strokeWidth={1}
        />
        <rect x={34} y={-29} width={52} height={8} rx={1.5} fill="#162033" stroke="#3a4a60" strokeWidth={0.8} />
        <rect x={34} y={21} width={52} height={8} rx={1.5} fill="#162033" stroke="#3a4a60" strokeWidth={0.8} />
        <line x1={33} y1={-18} x2={88} y2={-18} stroke="#25334a" strokeWidth={1} />
        <line x1={33} y1={18} x2={88} y2={18} stroke="#25334a" strokeWidth={1} />
        {[
          [42, -25],
          [78, -25],
          [42, 25],
          [78, 25],
        ].map(([x, y]) => (
          <Bolt key={`${x}-${y}`} x={x} y={y} r={1.6} />
        ))}
      </g>
    </g>
  );
}

function Bolt({ x, y, r = 2 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#71839d" stroke="#020409" strokeWidth={0.6} />
      <line x1={-r * 0.55} y1={0} x2={r * 0.55} y2={0} stroke="#0b1018" strokeWidth={0.45} />
    </g>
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

/** Supply plumbing enters from the right-side bulkhead and feeds the turbine. */
function SupplyLines({ flow }: { flow: MotionValue<number> }) {
  const inletY = TURBO.y - TURBO_HALF - 18;
  const sideY = TURBO.y - 18;
  const inlet = `M ${AW + 48} ${inletY - 13} H ${TURBO.x + 28} C ${TURBO.x + 15} ${inletY - 13}, ${TURBO.x + 13} ${inletY}, ${TURBO.x} ${inletY}`;
  const side = `M ${AW + 42} ${sideY + 2} H ${TURBO.x + 52} C ${TURBO.x + 39} ${sideY + 2}, ${TURBO.x + 39} ${sideY + 16}, ${TURBO.x + 30} ${sideY + 22}`;

  return (
    <g>
      {[inlet, side].map((d, i) => (
        <g key={i}>
          <path d={d} stroke="#172230" strokeWidth={6.5} strokeLinecap="round" />
          <path d={d} stroke="#2a3650" strokeWidth={4} strokeLinecap="round" />
          <motion.path
            d={d}
            stroke={ACCENT}
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={0.72}
            strokeDasharray="3 8"
            style={{ strokeDashoffset: flow }}
          />
        </g>
      ))}
      <circle cx={TURBO.x} cy={inletY} r={3.4} fill="#11161d" stroke={ACCENT} strokeWidth={0.8} />
      <circle cx={TURBO.x + 30} cy={sideY + 22} r={3} fill="#11161d" stroke={ACCENT} strokeWidth={0.75} />
    </g>
  );
}

/** Curved fuel lines from the turbopump's BOTTOM discharge manifold out to each
 *  piston cylinder - splitting up to the top piston and down to the bottom one,
 *  per the sketch. Propellant always marches turbine -> piston (outward),
 *  independent of scroll direction; the march idles slowly and speeds up while
 *  scrolling (driven by the shared `flow` value). */
function FuelLines({ flow }: { flow: MotionValue<number> }) {
  const top = headPoint(PINION_TOP_Y, THETA_TOP);
  const bot = headPoint(PINION_BOT_Y, THETA_BOT);
  const outUp = { x: TURBO.x - 10, y: MANIFOLD_Y }; // bottom-left port -> up
  const outDn = { x: TURBO.x + 10, y: MANIFOLD_Y }; // bottom-right port -> down

  // both authored outlet -> head, so a decreasing dash offset marches outward.
  const lines = [
    // up to the top piston: leaves the bottom, hugs the left of the body, climbs
    `M ${outUp.x} ${outUp.y} C ${TURBO.x - 42} ${TURBO.y + 20}, ${top.x - 34} ${top.y + 150}, ${top.x} ${top.y}`,
    // down to the bottom piston
    `M ${outDn.x} ${outDn.y} C ${TURBO.x + 30} ${TURBO.y + 150}, ${bot.x + 20} ${bot.y - 120}, ${bot.x} ${bot.y}`,
  ];

  return (
    <g>
      {lines.map((d, i) => (
        <g key={i}>
          {/* tube body */}
          <path d={d} stroke="#172230" strokeWidth={5.5} strokeLinecap="round" />
          {/* flowing propellant (dash period 12 == "3 9") */}
          <motion.path
            d={d}
            stroke={ACCENT}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.6}
            strokeDasharray="3 9"
            style={{ strokeDashoffset: flow }}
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

/** Vertical turbopump with an OPEN casing so the spinning compressor impeller is
 *  exposed (Arav: "i dont want the case on the turbo, i wanna see the spinning
 *  compressor blades on the inside"). Inlet eye on top, exposed centrifugal
 *  impeller in the middle, bottom discharge manifold feeding the fuel lines. The
 *  impeller spins (idle creep + scroll burst), fed independently of the rack. */
function Turbopump({ spin }: { spin: MotionValue<number> }) {
  const { x, y } = TURBO;
  const bodyTop = y - TURBO_HALF;
  const bodyH = TURBO_HALF * 2;
  const RIM = 33; // open casing / impeller radius
  const blades = Array.from({ length: 11 });
  // one back-swept centrifugal blade, hub -> rim; copies rotated around centre
  const blade = "M 6 -1 Q 19 -10 31 -6 Q 31 -2.5 27 -1 Q 17 1.5 6 3 Z";

  return (
    <g>
      {/* ── bottom discharge manifold + outlet nozzles (fuel lines attach) ── */}
      <rect
        x={x - 22}
        y={bodyTop + bodyH}
        width={44}
        height={16}
        rx={4}
        fill="#0d1116"
        stroke="#3a4a60"
        strokeWidth={1.2}
      />
      {[-10, 10].map((dx) => (
        <rect key={dx} x={x + dx - 3} y={bodyTop + bodyH + 12} width={6} height={7} rx={1.5} fill="#11161d" stroke={ACCENT} strokeWidth={0.7} opacity={0.85} />
      ))}

      {/* ── top inlet eye + throat down onto the impeller ── */}
      <path
        d={`M ${x - 8} ${y - RIM + 6} L ${x - 6} ${bodyTop - 18} L ${x + 6} ${bodyTop - 18} L ${x + 8} ${y - RIM + 6} Z`}
        fill="#0d1116"
        stroke="#2a3550"
        strokeWidth={1}
      />
      <ellipse cx={x} cy={bodyTop - 18} rx={9} ry={3.4} fill="#11161d" stroke="#2a3550" strokeWidth={0.8} />

      {/* ── open volute casing: rim outline + scroll to the discharge, no solid
             body, so the rotor is seen through it ── */}
      <circle cx={x} cy={y} r={RIM + 4} fill="none" stroke="#1c2330" strokeWidth={3} opacity={0.4} />
      <circle cx={x} cy={y} r={RIM} fill="#070a0e" fillOpacity={0.5} stroke="#3a4a60" strokeWidth={1.3} strokeDasharray="2 3.5" />
      <path d={`M ${x + RIM} ${y} Q ${x + RIM + 11} ${y + RIM - 2}, ${x + 12} ${bodyTop + bodyH}`} fill="none" stroke="#2a3550" strokeWidth={1.3} />
      <path d={`M ${x - RIM} ${y} Q ${x - RIM - 11} ${y + RIM - 2}, ${x - 12} ${bodyTop + bodyH}`} fill="none" stroke="#2a3550" strokeWidth={1.3} />

      {/* ── exposed centrifugal impeller: hub + back-swept blades, spinning ── */}
      <g transform={`translate(${x} ${y})`}>
        <motion.g style={{ rotate: spin, transformBox: "fill-box", transformOrigin: "center" }}>
          {blades.map((_, i) => (
            <path
              key={i}
              d={blade}
              fill="#16232f"
              stroke={ACCENT}
              strokeWidth={0.8}
              opacity={0.9}
              transform={`rotate(${(i * 360) / blades.length})`}
            />
          ))}
          <circle r={7} fill="#101722" stroke={STEEL} strokeWidth={1.2} />
          <circle r={2} fill={STEEL} />
        </motion.g>
      </g>
    </g>
  );
}
