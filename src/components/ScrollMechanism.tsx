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
import {
  resolveScrollMechanismGeometry,
  SCROLL_MECHANISM_VIEWBOX,
} from "@/lib/scrollMechanismGeometry";
import { usePageVisibility } from "@/lib/usePageVisibility";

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
const GEOMETRY = resolveScrollMechanismGeometry();

// ── unified SVG geometry (user units) ──────────────────────────────
const AW = SCROLL_MECHANISM_VIEWBOX.width;
const AH = SCROLL_MECHANISM_VIEWBOX.height;

const RACK_BAR_X = GEOMETRY.rack.barX;
const RACK_BAR_W = GEOMETRY.rack.barWidth;
const RACK_TOOTH_D = GEOMETRY.rack.toothDepth;
const TEETH = GEOMETRY.pinion.teeth;
const R = GEOMETRY.pinion.radius;
const RACK_PITCH = GEOMETRY.rack.pitch;
const RACK_TOOTH_H = GEOMETRY.rack.toothHeight;
const TOOTH = GEOMETRY.pinion.toothDepth;

const PINION_X =
  RACK_BAR_X + RACK_BAR_W + RACK_TOOTH_D + R + GEOMETRY.pinion.meshOffset;
const PINION_TOP_Y = GEOMETRY.pinion.topY;
const PINION_BOT_Y = GEOMETRY.pinion.bottomY;
const RACK_TOOTH_Y_OFFSET =
  PINION_TOP_Y -
  Math.round(PINION_TOP_Y / RACK_PITCH) * RACK_PITCH -
  RACK_TOOTH_H / 2 +
  GEOMETRY.rack.phase;
const PINION_BOT_PHASE = (PINION_BOT_Y - PINION_TOP_Y) / R;
const PINION_BOT_PHASE_DEG = PINION_BOT_PHASE * (180 / Math.PI);

const CRANK = 12; // crank-pin radius on the pinion
const ROD = 58; // connecting-rod length (long -> piston reaches outward)
const THETA_TOP = -34; // piston axis: up-and-out
const THETA_BOT = 34; // piston axis: down-and-out

const TURBO = { x: 88, y: AH / 2 }; // vertical volute, centred between the pistons
const TURBO_SCALE = 1.25;
const TURBO_BASE_HALF = 88; // unscaled half body height
const BULKHEAD_X = 162; // right structure continues mostly offscreen

// idle-vs-scroll rates for the pump (A3 / B3): slow creep when still, faster
// while scrolling. Spin is in degrees; flow is a stroke-dash offset in px.
const IDLE_DPS = 38; // impeller idle spin (deg / second)
const SCROLL_DPP = 1.8; // extra impeller spin (deg / px scrolled)
const IDLE_FLOW = 9; // propellant idle march (px / second)
const FLOW_PP = 0.55; // extra propellant march (px / px scrolled)

const rad = (d: number) => (d * Math.PI) / 180;
const turboPoint = (dx: number, dy: number) => ({
  x: TURBO.x + dx * TURBO_SCALE,
  y: TURBO.y + dy * TURBO_SCALE,
});

export function ScrollMechanism() {
  const [layout, setLayout] = useState({ enabled: false, scale: 1 });

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1536px)");
    const update = () => {
      const gutterWidth = Math.max(0, (window.innerWidth - 1184) / 2);
      const availableHeight = Math.max(1, window.innerHeight - 32);
      const scale = Math.min(1, gutterWidth / AW, availableHeight / AH);
      setLayout({ enabled: media.matches, scale });
    };
    update();
    media.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!layout.enabled) return null;
  return <ScrollMechanismAssembly scale={layout.scale} />;
}

function ScrollMechanismAssembly({ scale }: { scale: number }) {
  const reduce = useReducedMotion();
  const pageVisible = usePageVisibility();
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

  // Rack scrolls 1:1. We only need the repeating tooth phase for the visible
  // strip, while the pinion angle still derives from the full travel.
  const rackPhase = useTransform(travel, (v) => {
    const scaledTravel = v / scale;
    return -(((scaledTravel % RACK_PITCH) + RACK_PITCH) % RACK_PITCH);
  });
  const gearDeg = useTransform(
    travel,
    (v) => (v / (R * scale)) * (180 / Math.PI) + GEOMETRY.pinion.phaseDeg,
  );
  const gearDegBot = useTransform(gearDeg, (g) => g + PINION_BOT_PHASE_DEG);
  const aTop = useTransform(
    travel,
    (v) => v / (R * scale) + rad(GEOMETRY.pinion.phaseDeg) - rad(THETA_TOP),
  );
  const aBot = useTransform(
    travel,
    (v) =>
      v / (R * scale) +
      rad(GEOMETRY.pinion.phaseDeg) +
      PINION_BOT_PHASE -
      rad(THETA_BOT),
  );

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
    if (!pageHeight || !viewportHeight) return (viewportHeight + 96) / scale;
    return (pageHeight - v - 48) / scale;
  });

  useAnimationFrame((_, delta) => {
    if (reduce || !pageVisible) return;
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
        style={{ width: AW * scale }}
      >
        {/* home handoff wrapper - mounted below the hero, then scrolled into view */}
        <motion.div className="absolute inset-0" style={{ y: entryY }}>
          {/* fixed structure behind the rack and moving gear train */}
          <svg
            className="absolute left-0 -translate-y-1/2 overflow-visible"
            style={{ top: `calc(50% + ${16 * scale}px)` }}
            width={AW * scale}
            height={AH * scale}
            viewBox={`0 0 ${AW} ${AH}`}
            fill="none"
            overflow="visible"
          >
            <FixedMounts />
          </svg>

          {/* toothed rack - static guide rail; the teeth scroll 1:1 with the page */}
          <Rack phase={rackPhase} bottomClampY={bottomRackY} scale={scale} />

          {/* the gear + piston + turbopump assembly, vertically centred */}
          <svg
            className="absolute left-0 -translate-y-1/2 overflow-visible"
            style={{ top: `calc(50% + ${16 * scale}px)` }}
            width={AW * scale}
            height={AH * scale}
            viewBox={`0 0 ${AW} ${AH}`}
            fill="none"
            overflow="visible"
          >
            <SupplyLines flow={flow} />
            <Drive cx={PINION_X} cy={PINION_TOP_Y} theta={THETA_TOP} gearDeg={gearDeg} a={aTop} />
            <Drive cx={PINION_X} cy={PINION_BOT_Y} theta={THETA_BOT} gearDeg={gearDegBot} a={aBot} />
            <Turbopump spin={spin} />
            <FuelLines flow={flow} />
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
  phase,
  bottomClampY,
  scale,
}: {
  phase: MotionValue<number>;
  bottomClampY: MotionValue<number>;
  scale: number;
}) {
  const rackTeeth = Array.from({ length: 90 });
  const toothHeight = RACK_TOOTH_H;
  const toothWidth = RACK_TOOTH_D + 2;
  const rootInsetY = GEOMETRY.rack.rootInsetY;
  const shoulderX = GEOMETRY.rack.shoulderX;
  const tipInsetY = GEOMETRY.rack.tipInsetY;

  return (
    <div
      className="absolute left-0 top-0"
      style={{
        width: AW,
        height: `${100 / scale}%`,
        transform: `scale(${scale})`,
        transformOrigin: "left top",
      }}
    >
      <div
        className="absolute rounded-[3px] border border-[#03050a]"
        style={{
          left: RACK_BAR_X,
          width: RACK_BAR_W,
          top: 0,
          height: "100%",
          backgroundImage:
            "linear-gradient(90deg, #05080d 0%, #111827 32%, #192235 58%, #080d14 100%)",
          boxShadow:
            "inset 1px 0 0 rgba(142,160,189,0.20), inset -1px 0 0 rgba(0,0,0,0.82), 4px 0 18px rgba(0,0,0,0.32)",
        }}
      >
        <div
          className="absolute inset-y-0 left-[3px] w-px bg-[#33435b]/70"
          style={{ boxShadow: "5px 0 0 rgba(4,7,12,0.66), 7px 0 0 rgba(142,160,189,0.08)" }}
        />
        <div className="absolute inset-y-0 left-[6px] w-px bg-black/45" />
        <svg
          className="absolute inset-y-0 overflow-hidden"
          width={RACK_TOOTH_D + 7}
          height="100%"
          style={{ left: RACK_BAR_W - 1 }}
        >
          <motion.g style={{ y: phase }}>
            {rackTeeth.map((_, i) => {
              const y = RACK_TOOTH_Y_OFFSET + i * RACK_PITCH - RACK_PITCH;
              return (
                <g key={i}>
                  <path
                    d={`M 0 ${y + rootInsetY} L ${shoulderX} ${y + 0.4} L ${toothWidth} ${
                      y + tipInsetY
                    } L ${toothWidth} ${y + toothHeight - tipInsetY} L ${shoulderX} ${
                      y + toothHeight - 0.4
                    } L 0 ${y + toothHeight - rootInsetY} Z`}
                    fill="#5f708a"
                    stroke="#1a2433"
                    strokeWidth="0.7"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={`M 2.8 ${y + 2.1} L ${toothWidth - 1.5} ${y + 3.4} L ${
                      toothWidth - 1.5
                    } ${y + toothHeight / 2}`}
                    stroke="#9aabc7"
                    strokeWidth="0.65"
                    strokeLinecap="round"
                    opacity="0.5"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={`M 0.8 ${y + toothHeight - rootInsetY} L ${toothWidth - 1.2} ${
                      y + toothHeight - tipInsetY - 1.1
                    }`}
                    stroke="#2d3a4f"
                    strokeWidth="0.8"
                    strokeLinecap="round"
                    opacity="0.75"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}
          </motion.g>
        </svg>
        <motion.div
          className="absolute inset-y-0"
          style={{
            left: RACK_BAR_W - 1,
            width: 1,
            y: phase,
            backgroundImage: `repeating-linear-gradient(180deg, rgba(154,171,199,0.54) 0 1px, transparent 1px ${RACK_PITCH}px)`,
            boxShadow: "1px 0 0 rgba(0,0,0,0.65)",
          }}
        />
        <RackEndClamp position="top" />
        <RackEndClamp position="bottom" y={bottomClampY} />
      </div>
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
        x={82}
        y={8}
        width={112}
        height={AH - 16}
        rx={7}
        fill="#05080d"
        stroke="#182235"
        strokeWidth={0.8}
        opacity={0.34}
      />
      <line x1={140} y1={18} x2={140} y2={AH - 18} stroke="#263247" strokeWidth={1.1} />
      <line x1={158} y1={18} x2={158} y2={AH - 18} stroke="#263247" strokeWidth={1.1} />
      {[40, 140, 240, AH - 240, AH - 140, AH - 40].map((y) => (
        <g key={y}>
          <line x1={106} y1={y} x2={194} y2={y} stroke="#141d2b" strokeWidth={2.4} />
          <Bolt x={152} y={y} r={1.6} />
          <Bolt x={168} y={y} r={1.6} />
        </g>
      ))}

      {[PINION_TOP_Y, TURBO.y, PINION_BOT_Y].map((y) => (
        <g key={y}>
          <rect x={BULKHEAD_X - 12} y={y - 5} width={70} height={10} rx={2} fill="#101825" stroke="#2b3950" strokeWidth={0.8} />
          <line x1={BULKHEAD_X - 8} y1={y} x2={BULKHEAD_X + 58} y2={y} stroke="#42526a" strokeWidth={1.1} />
          <Bolt x={BULKHEAD_X} y={y} r={1.5} />
          <Bolt x={BULKHEAD_X + 16} y={y} r={1.5} />
        </g>
      ))}

      {drives.map((drive) => (
        <DriveMount key={drive.cy} cy={drive.cy} theta={drive.theta} />
      ))}

      {/* pump backplate */}
      <rect
        x={TURBO.x - 41 * TURBO_SCALE}
        y={TURBO.y - (TURBO_BASE_HALF + 43) * TURBO_SCALE}
        width={82 * TURBO_SCALE}
        height={(TURBO_BASE_HALF * 2 + 103) * TURBO_SCALE}
        rx={7}
        fill={MOUNT}
        stroke={MOUNT_EDGE}
        strokeWidth={1}
        opacity={0.9}
      />
      <rect
        x={TURBO.x - 33 * TURBO_SCALE}
        y={TURBO.y - (TURBO_BASE_HALF + 32) * TURBO_SCALE}
        width={66 * TURBO_SCALE}
        height={(TURBO_BASE_HALF * 2 + 79) * TURBO_SCALE}
        rx={5}
        fill="#060a10"
        stroke="#172234"
        strokeWidth={0.8}
      />
      {[
        [TURBO.x - 31 * TURBO_SCALE, TURBO.y - (TURBO_BASE_HALF + 29) * TURBO_SCALE],
        [TURBO.x + 31 * TURBO_SCALE, TURBO.y - (TURBO_BASE_HALF + 29) * TURBO_SCALE],
        [TURBO.x - 31 * TURBO_SCALE, TURBO.y + (TURBO_BASE_HALF + 39) * TURBO_SCALE],
        [TURBO.x + 31 * TURBO_SCALE, TURBO.y + (TURBO_BASE_HALF + 39) * TURBO_SCALE],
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
        x={BULKHEAD_X}
        y={-36}
        width={74}
        height={AH + 72}
        rx={4}
        fill="#070b11"
        stroke="#25344b"
        strokeWidth={1.1}
      />
      <rect
        x={BULKHEAD_X + 8}
        y={-28}
        width={17}
        height={AH + 56}
        rx={2}
        fill="#111827"
        stroke="#40506a"
        strokeWidth={0.8}
      />
      {[-10, 80, 170, 260, 350, 440, 530, 620, 710].map((y) => (
        <g key={y}>
          <line x1={BULKHEAD_X} y1={y} x2={BULKHEAD_X + 74} y2={y} stroke="#151f2f" strokeWidth={3} />
          <Bolt x={BULKHEAD_X + 12} y={y} r={1.6} />
        </g>
      ))}
      <text
        x={BULKHEAD_X + 31}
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
        <PinionGear />
      </motion.g>

      {/* crank pin (sits on the gear, anchors the rod) */}
      <motion.circle cx={crankX} cy={crankY} r={3.6} fill="#2b3647" stroke={STEEL} strokeWidth={1.2} />
    </g>
  );
}

function PinionGear() {
  const teeth = Array.from({ length: TEETH });
  const spokes = [0, 60, 120];
  const bolts = Array.from({ length: 6 });
  const outer = R + TOOTH;
  const root = R - GEOMETRY.pinion.rootInset;
  const tipHalf = GEOMETRY.pinion.tipHalfWidth;
  const rootHalf = GEOMETRY.pinion.rootHalfWidth;

  return (
    <g>
      {teeth.map((_, i) => (
        <g key={i} transform={`rotate(${(i * 360) / TEETH})`}>
          <path
            d={`M ${-rootHalf} ${-root} L ${-tipHalf} ${-(outer - 1.8)} Q 0 ${-(outer + 0.8)} ${tipHalf} ${
              -(outer - 1.8)
            } L ${rootHalf} ${-root} Z`}
            fill="#5f708a"
            stroke="#192333"
            strokeWidth={0.75}
          />
          <path
            d={`M ${-tipHalf + 1.2} ${-(outer - 1.2)} Q 0 ${-(outer + 0.1)} ${tipHalf - 1.2} ${
              -(outer - 1.2)
            }`}
            stroke="#a4b5cf"
            strokeWidth={0.7}
            strokeLinecap="round"
            opacity={0.48}
          />
          <path
            d={`M ${-rootHalf + 0.9} ${-(root - 1.8)} L ${rootHalf - 1.1} ${-(root - 3.1)}`}
            stroke="#2a374b"
            strokeWidth={0.8}
            strokeLinecap="round"
            opacity={0.8}
          />
        </g>
      ))}

      <circle r={R - 1.2} fill="#121a27" stroke="#71829c" strokeWidth={1.5} />
      <circle r={R - 6.5} fill="#0b111a" stroke="#2c3a50" strokeWidth={1.1} />
      <circle r={R - 14} fill="#151e2d" stroke="#42516a" strokeWidth={0.9} opacity={0.95} />

      {spokes.map((d) => (
        <g key={d} transform={`rotate(${d})`}>
          <rect
            x={-2.1}
            y={-(R - 7.5)}
            width={4.2}
            height={(R - 7.5) * 2}
            rx={1.6}
            fill="#223047"
            stroke="#101824"
            strokeWidth={0.55}
          />
          <line
            x1={1.9}
            y1={-(R - 10)}
            x2={1.9}
            y2={R - 10}
            stroke="#4f5f78"
            strokeWidth={0.45}
            opacity={0.55}
          />
        </g>
      ))}

      <circle r={13.2} fill="#0d141f" stroke="#566680" strokeWidth={1.1} />
      {bolts.map((_, i) => (
        <g key={i} transform={`rotate(${i * 60}) translate(0 -17.2)`}>
          <circle r={1.6} fill="#72839d" stroke="#060a10" strokeWidth={0.45} />
          <line x1={-0.9} y1={0} x2={0.9} y2={0} stroke="#0b1018" strokeWidth={0.35} />
        </g>
      ))}
      <circle r={6.4} fill="#1b2433" stroke={STEEL} strokeWidth={1.15} />
      <circle r={1.8} fill={STEEL} />
    </g>
  );
}

/** Supply plumbing enters from the right-side bulkhead and feeds the turbine. */
function SupplyLines({ flow }: { flow: MotionValue<number> }) {
  const inletPort = turboPoint(0, -TURBO_BASE_HALF + 4);
  const sidePort = turboPoint(30, 4);
  const inlet = `M ${AW + 48} ${inletPort.y - 13} H ${inletPort.x + 42} C ${inletPort.x + 20} ${inletPort.y - 13}, ${inletPort.x + 18} ${inletPort.y}, ${inletPort.x} ${inletPort.y}`;
  const side = `M ${AW + 42} ${sidePort.y - 20} H ${sidePort.x + 34} C ${sidePort.x + 18} ${sidePort.y - 20}, ${sidePort.x + 16} ${sidePort.y - 6}, ${sidePort.x} ${sidePort.y}`;

  return (
    <g>
      {[inlet, side].map((d, i) => (
        <g key={i}>
          <path d={d} stroke="#172230" strokeWidth={i === 0 ? 19.5 : 6.5} strokeLinecap="round" />
          <path d={d} stroke="#2a3650" strokeWidth={i === 0 ? 12 : 4} strokeLinecap="round" />
          <motion.path
            d={d}
            stroke={ACCENT}
            strokeWidth={i === 0 ? 5.4 : 1.8}
            strokeLinecap="round"
            opacity={i === 0 ? 0.58 : 0.72}
            strokeDasharray="3 8"
            style={{ strokeDashoffset: flow }}
          />
        </g>
      ))}
      <circle cx={inletPort.x} cy={inletPort.y} r={3.4} fill="#11161d" stroke={ACCENT} strokeWidth={0.8} />
      <circle cx={sidePort.x} cy={sidePort.y} r={3} fill="#11161d" stroke={ACCENT} strokeWidth={0.75} />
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
  const outUp = turboPoint(-10, TURBO_BASE_HALF + 12); // bottom-left port -> up
  const outDn = turboPoint(10, TURBO_BASE_HALF + 12); // bottom-right port -> down
  const topLineX = TURBO.x - 70;

  // both authored outlet -> head, so a decreasing dash offset marches outward.
  const lines = [
    // up to the top piston: leaves the bottom, loops outside the pump body, climbs
    `M ${outUp.x} ${outUp.y}
      C ${TURBO.x - 44} ${outUp.y - 8}, ${topLineX} ${TURBO.y + 116}, ${topLineX} ${TURBO.y + 34}
      C ${topLineX} ${TURBO.y - 78}, ${top.x - 62} ${top.y + 84}, ${top.x} ${top.y}`,
    // down to the bottom piston
    `M ${outDn.x} ${outDn.y} C ${TURBO.x + 34} ${TURBO.y + 168}, ${bot.x + 20} ${bot.y - 120}, ${bot.x} ${bot.y}`,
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

/** Vertical jet-engine cutaway pump stage: intake fan, compressor/turbine rows,
 *  combustor cans, central shaft, and bottom discharge manifold feeding the
 *  fuel lines. Fan/turbine details spin with the same idle + scroll burst. */
function Turbopump({ spin }: { spin: MotionValue<number> }) {
  const { x, y } = TURBO;
  const top = y - TURBO_BASE_HALF;
  const bottom = y + TURBO_BASE_HALF;
  const fanY = top + 34;
  const baseManifoldY = y + TURBO_BASE_HALF + 12;
  const compressorRows = Array.from({ length: 8 });
  const turbineRows = Array.from({ length: 5 });

  return (
    <g transform={`translate(${x} ${y}) scale(${TURBO_SCALE}) translate(${-x} ${-y})`}>
      {/* cutaway nacelle */}
      <path
        d={`M ${x - 41} ${top + 8}
            C ${x - 54} ${top + 70}, ${x - 47} ${bottom - 22}, ${x - 24} ${bottom + 29}
            L ${x + 24} ${bottom + 29}
            C ${x + 47} ${bottom - 22}, ${x + 54} ${top + 70}, ${x + 41} ${top + 8}
            Z`}
        fill={MOUNT}
        fillOpacity={0.76}
        stroke={MOUNT_EDGE}
        strokeWidth={1.2}
      />
      <path
        d={`M ${x - 33} ${top + 19}
            C ${x - 41} ${top + 82}, ${x - 36} ${bottom - 18}, ${x - 16} ${bottom + 18}
            M ${x + 33} ${top + 19}
            C ${x + 41} ${top + 82}, ${x + 36} ${bottom - 18}, ${x + 16} ${bottom + 18}`}
        stroke={ACCENT}
        strokeWidth={1}
        opacity={0.32}
      />

      {/* central shaft and core cutaway */}
      <path
        d={`M ${x - 18} ${fanY + 13}
            C ${x - 24} ${y - 12}, ${x - 17} ${bottom - 16}, ${x - 9} ${bottom + 22}
            L ${x + 9} ${bottom + 22}
            C ${x + 17} ${bottom - 16}, ${x + 24} ${y - 12}, ${x + 18} ${fanY + 13}
            Z`}
        fill="#05080d"
        fillOpacity={0.78}
        stroke={MOUNT_EDGE}
        strokeWidth={1}
      />
      <rect x={x - 4.5} y={fanY + 10} width={9} height={bottom - fanY + 34} rx={3} fill={STEEL_DIM} stroke="#29364a" strokeWidth={0.9} />
      <rect x={x - 2} y={fanY + 13} width={4} height={bottom - fanY + 26} rx={2} fill={STEEL} opacity={0.48} />

      {/* nose cone and intake fan */}
      <path
        d={`M ${x} ${top - 14}
            C ${x - 8} ${top + 1}, ${x - 9} ${top + 21}, ${x - 4.8} ${fanY + 0.8}
            C ${x - 2.4} ${fanY + 3}, ${x + 2.4} ${fanY + 3}, ${x + 4.8} ${fanY + 0.8}
            C ${x + 9} ${top + 21}, ${x + 8} ${top + 1}, ${x} ${top - 14}
            Z`}
        fill="#1b2433"
        stroke={STEEL}
        strokeWidth={1}
      />
      <path
        d={`M ${x} ${top - 10}
            C ${x + 4} ${top + 6}, ${x + 3} ${top + 20}, ${x} ${top + 26}
            C ${x - 2.4} ${top + 32}, ${x - 2.2} ${fanY - 1}, ${x} ${fanY + 1.8}`}
        stroke={ACCENT}
        strokeWidth={0.7}
        opacity={0.38}
      />
      <g transform={`translate(${x} ${fanY})`}>
        <ellipse rx={38} ry={10} fill="#0b121b" stroke={MOUNT_EDGE} strokeWidth={1.1} />
        <HorizontalRotor spin={spin} count={13} rx={31} ry={5.4} length={8.5} strokeWidth={1.35} />
        <ellipse rx={10} ry={4.2} fill="#172236" stroke={STEEL} strokeWidth={0.8} />
      </g>

      {/* compressor stator/rotor stack */}
      {compressorRows.map((_, i) => {
        const yy = top + 61 + i * 8.2;
        const rx = 25 - i * 0.9;
        const rotor = i % 2 === 0;
        return (
          <CompressorStage
            key={i}
            spin={spin}
            x={x}
            y={yy}
            rx={rx}
            rotor={rotor}
            index={i}
          />
        );
      })}

      {/* combustor cans with accent core lines */}
      {[-24, 24].map((dx) => (
        <g key={dx}>
          <path
            d={`M ${x + dx - 8} ${y - 2}
                C ${x + dx - 12} ${y + 22}, ${x + dx - 10} ${bottom - 54}, ${x + dx - 4} ${bottom - 34}
                L ${x + dx + 4} ${bottom - 34}
                C ${x + dx + 10} ${bottom - 54}, ${x + dx + 12} ${y + 22}, ${x + dx + 8} ${y - 2}
                Z`}
            fill="#172236"
            fillOpacity={0.76}
            stroke={STEEL_DIM}
            strokeWidth={0.9}
          />
          <path
            d={`M ${x + dx} ${y + 5} C ${x + dx - 4} ${y + 31}, ${x + dx - 3} ${bottom - 53}, ${x + dx} ${bottom - 39}`}
            stroke={ACCENT}
            strokeWidth={1.2}
            opacity={0.46}
          />
        </g>
      ))}

      {/* turbine rows and lower spinning stage */}
      {turbineRows.map((_, i) => {
        const yy = bottom - 70 + i * 9.2;
        const rx = 21 - i * 1.15;
        const rotor = i % 2 === 0;
        return (
          <CompressorStage
            key={i}
            spin={spin}
            x={x}
            y={yy}
            rx={rx}
            rotor={rotor}
            index={i + 16}
          />
        );
      })}
      <g transform={`translate(${x} ${bottom - 32})`}>
        <HorizontalRotor spin={spin} count={10} rx={20} ry={4.3} length={6.5} strokeWidth={1.15} />
        <ellipse rx={7} ry={3.4} fill="#172236" stroke={STEEL} strokeWidth={0.7} />
      </g>

      {/* pump discharge collector */}
      <path
        d={`M ${x - 20} ${bottom - 10}
            L ${x + 20} ${bottom - 10}
            L ${x + 16} ${baseManifoldY - 9}
            L ${x - 16} ${baseManifoldY - 9}
            Z`}
        fill="#111722"
        stroke={STEEL_DIM}
        strokeWidth={0.9}
      />
      <path
        d={`M ${x - 9} ${bottom - 2} C ${x - 9} ${bottom + 10}, ${x - 11} ${baseManifoldY - 13}, ${x - 10} ${baseManifoldY - 8}
            M ${x + 9} ${bottom - 2} C ${x + 9} ${bottom + 10}, ${x + 11} ${baseManifoldY - 13}, ${x + 10} ${baseManifoldY - 8}`}
        stroke={ACCENT}
        strokeWidth={0.8}
        opacity={0.42}
      />

      {/* bottom discharge manifold + outlet nozzles (fuel lines attach) */}
      <rect
        x={x - 22}
        y={baseManifoldY - 8}
        width={44}
        height={16}
        rx={4}
        fill="#0d1116"
        stroke="#3a4a60"
        strokeWidth={1.2}
      />
      {[-10, 10].map((dx) => (
        <rect key={dx} x={x + dx - 3} y={baseManifoldY + 4} width={6} height={7} rx={1.5} fill="#11161d" stroke={ACCENT} strokeWidth={0.7} opacity={0.85} />
      ))}
    </g>
  );
}

function HorizontalRotor({
  spin,
  count,
  rx,
  ry,
  length,
  strokeWidth,
  pitch = -1,
}: {
  spin: MotionValue<number>;
  count: number;
  rx: number;
  ry: number;
  length: number;
  strokeWidth: number;
  pitch?: 1 | -1;
}) {
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => (
        <HorizontalRotorBlade
          key={i}
          spin={spin}
          index={i}
          count={count}
          rx={rx}
          ry={ry}
          length={length}
          strokeWidth={strokeWidth}
          pitch={pitch}
        />
      ))}
    </g>
  );
}

function HorizontalRotorBlade({
  spin,
  index,
  count,
  rx,
  ry,
  length,
  strokeWidth,
  pitch,
}: {
  spin: MotionValue<number>;
  index: number;
  count: number;
  rx: number;
  ry: number;
  length: number;
  strokeWidth: number;
  pitch: 1 | -1;
}) {
  const phase = (index * 360) / count;
  const x = useTransform(spin, (s) => Math.cos(rad(s + phase)) * rx);
  const y = useTransform(spin, (s) => Math.sin(rad(s + phase)) * ry);
  const opacity = useTransform(
    spin,
    (s) => 0.26 + ((Math.sin(rad(s + phase)) + 1) / 2) * 0.48,
  );
  const scaleX = useTransform(
    spin,
    (s) => 0.55 + Math.abs(Math.cos(rad(s + phase))) * 0.5,
  );
  const skewX = useTransform(spin, (s) => Math.sin(rad(s + phase)) * -18 * pitch);
  const bladeHeight = strokeWidth * 4.2;
  const bladeInset = length * 0.34;

  return (
    <motion.g
      style={{
        x,
        y,
        opacity,
        scaleX,
        skewX,
        transformBox: "fill-box",
        transformOrigin: "center",
      }}
    >
      <path
        d={`M ${-length} ${-bladeHeight * 0.38}
            C ${-bladeInset} ${-bladeHeight * (pitch > 0 ? 0.3 : 0.72)}, ${bladeInset * 0.55} ${-bladeHeight * (pitch > 0 ? 0.2 : 0.58)}, ${length} ${-bladeHeight * 0.18}
            L ${length - bladeInset * 0.22} ${bladeHeight * 0.46}
            C ${bladeInset * 0.25} ${bladeHeight * (pitch > 0 ? 0.25 : 0.68)}, ${-bladeInset} ${bladeHeight * (pitch > 0 ? 0.78 : 0.42)}, ${-length} ${bladeHeight * 0.2}
            Z`}
        fill="#1c2a3d"
        stroke={STEEL_DIM}
        strokeWidth={strokeWidth * 0.42}
        strokeLinejoin="round"
      />
      <path
        d={`M ${-length + bladeInset * 0.18} ${-bladeHeight * 0.1}
            C ${-bladeInset * 0.3} ${bladeHeight * pitch * 0.34}, ${bladeInset * 0.6} ${bladeHeight * pitch * 0.24}, ${length - bladeInset * 0.2} ${-bladeHeight * pitch * 0.08}`}
        fill="none"
        stroke={ACCENT}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </motion.g>
  );
}

function CompressorStage({
  spin,
  x,
  y,
  rx,
  rotor,
  index,
}: {
  spin: MotionValue<number>;
  x: number;
  y: number;
  rx: number;
  rotor: boolean;
  index: number;
}) {
  return (
    <g>
      <ellipse
        cx={x}
        cy={y}
        rx={rx}
        ry={3.8}
        fill={rotor ? "#101825" : "#0d1420"}
        stroke={rotor ? ACCENT : STEEL_DIM}
        strokeWidth={rotor ? 0.75 : 0.65}
        opacity={rotor ? 0.74 : 0.62}
      />
      <g transform={`translate(${x} ${y})`}>
        {rotor ? (
          <HorizontalRotor
            spin={spin}
            count={8}
            rx={rx - 4}
            ry={2.45}
            length={2.9}
            strokeWidth={0.72}
            pitch={-1}
          />
        ) : (
          <StaticStatorVanes
            count={7}
            rx={rx - 4}
            ry={2.35}
            length={3.4}
            height={2.3}
            pitch={1}
            offset={index * 11}
          />
        )}
      </g>
    </g>
  );
}

function StaticStatorVanes({
  count,
  rx,
  ry,
  length,
  height,
  pitch,
  offset = 0,
}: {
  count: number;
  rx: number;
  ry: number;
  length: number;
  height: number;
  pitch: 1 | -1;
  offset?: number;
}) {
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const angle = rad((i * 360) / count + offset);
        const px = Math.cos(angle) * rx;
        const py = Math.sin(angle) * ry;
        const scaleX = 0.55 + Math.abs(Math.cos(angle)) * 0.5;
        const opacity = 0.34 + ((Math.sin(angle) + 1) / 2) * 0.32;

        return (
          <g
            key={i}
            transform={`translate(${px} ${py}) skewX(${22 * pitch}) scale(${scaleX} 1)`}
            opacity={opacity}
          >
            <path
              d={`M ${-length} ${-height * 0.34}
                  C ${-length * 0.32} ${-height * 0.6 * pitch}, ${length * 0.46} ${-height * 0.42 * pitch}, ${length} ${-height * 0.1}
                  L ${length - 0.7} ${height * 0.48}
                  C ${length * 0.28} ${height * 0.28 * pitch}, ${-length * 0.5} ${height * 0.58 * pitch}, ${-length} ${height * 0.22}
                  Z`}
              fill="#233044"
              stroke={STEEL_DIM}
              strokeWidth={0.42}
              strokeLinejoin="round"
            />
            <path
              d={`M ${-length + 0.8} ${height * pitch * 0.16}
                  C ${-length * 0.12} ${-height * pitch * 0.26}, ${length * 0.5} ${-height * pitch * 0.18}, ${length - 0.6} ${height * pitch * 0.08}`}
              fill="none"
              stroke={STEEL}
              strokeWidth={0.62}
              strokeLinecap="round"
              opacity={0.72}
            />
          </g>
        );
      })}
    </g>
  );
}
