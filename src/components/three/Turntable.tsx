"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import type { DisplayObject } from "@/lib/types";
import { GraphicsBoundary } from "@/components/GraphicsBoundary";
import { AnimatedMark } from "./AnimatedMark";

const TurntableScene = dynamic(() => import("./TurntableScene"), { ssr: false });
let scenePrewarmStarted = false;

function scheduleIdle(task: () => void, timeout = 900) {
  if (typeof window === "undefined") return () => {};
  const win = window as Window & {
    requestIdleCallback?: (
      callback: IdleRequestCallback,
      options?: IdleRequestOptions,
    ) => number;
    cancelIdleCallback?: (handle: number) => void;
  };

  if (win.requestIdleCallback) {
    const handle = win.requestIdleCallback(() => task(), { timeout });
    return () => win.cancelIdleCallback?.(handle);
  }

  const handle = window.setTimeout(task, Math.min(timeout, 250));
  return () => window.clearTimeout(handle);
}

function prewarmTurntable() {
  if (scenePrewarmStarted) return;
  scenePrewarmStarted = true;
  void import("./TurntableScene");
}

/**
 * Consistent showroom display for every entry. 3D shapes/models get the
 * interactive R3F scene (mounted only while in view); emblems and images get a
 * matching pedestal-framed fallback so the display method stays uniform.
 */
export function Turntable({
  display,
  accent = "#4cc2ff",
  interactive = true,
  eager = false,
  className = "",
}: {
  display: DisplayObject;
  accent?: string;
  interactive?: boolean;
  eager?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const cancelDeferredMount = useRef<(() => void) | null>(null);
  const [inView, setInView] = useState(false);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const sceneReady = useCallback(() => setReady(true), []);
  const is3D = display.type === "placeholder" || display.type === "model";

  useEffect(() => {
    const el = ref.current;
    if (!is3D || !el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        cancelDeferredMount.current?.();
        if (entry.isIntersecting) {
          cancelDeferredMount.current = scheduleIdle(() => setInView(true), 280);
        } else {
          setInView(false);
        }
      },
      { rootMargin: "480px 0px" },
    );
    io.observe(el);
    return () => {
      cancelDeferredMount.current?.();
      io.disconnect();
    };
  }, [is3D]);

  useEffect(() => {
    if (!is3D || reduced) return;
    return scheduleIdle(prewarmTurntable, 2200);
  }, [is3D, reduced]);

  const mountScene = is3D && (eager || inView);

  return (
    <div
      ref={ref}
      role={is3D ? (interactive ? "group" : "img") : undefined}
      aria-label={is3D ? (interactive ? "Interactive 3D engineering model. Drag to rotate." : "3D engineering model preview.") : undefined}
      className={`relative select-none overflow-hidden ${className}`}
    >
      <Pedestal accent={accent} />

      {display.type === "emblem" && (
        <Medallion label={display.label} accent={accent} />
      )}

      {display.type === "logo" && (
        <CompanyMark display={display} accent={accent} />
      )}

      {display.type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={display.src}
          alt={display.alt}
          className="absolute inset-0 h-full w-full object-contain p-8"
        />
      )}

      {is3D && (
        <>
          {(!mountScene || !ready) && <ShapeGlyph accent={accent} />}
          {mountScene && (
            <GraphicsBoundary fallback={null}>
              <TurntableScene
                shape={display.type === "placeholder" ? display.shape : undefined}
                src={display.type === "model" ? display.src : undefined}
                modelScale={display.type === "model" ? display.scale : undefined}
                modelRotation={display.type === "model" ? display.rotation : undefined}
                modelAnimation={display.type === "model" ? display.animation : undefined}
                motionEnabled={!reduced && !paused}
                onReady={sceneReady}
                accent={accent}
                interactive={interactive}
              />
            </GraphicsBoundary>
          )}
        </>
      )}

      {is3D && interactive && (
        <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-center gap-3">
          <span className="pointer-events-none rounded bg-bg/85 px-2 py-2 font-mono text-[10px] uppercase tracking-wider text-muted">Drag to rotate</span>
            <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play model animation" : "Pause model animation"} aria-pressed={paused} className="control-target inline-flex items-center justify-center gap-2 rounded border border-line bg-bg/90 px-3 text-xs text-muted hover:border-accent/50 hover:text-accent motion-reduce:hidden">
              {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
              {paused ? "Play" : "Pause"}
            </button>
        </div>
      )}
    </div>
  );
}

/* ── pedestal + fallbacks ───────────────────────────────────── */

function Pedestal({ accent }: { accent: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* soft floor glow */}
      <div
        className="absolute bottom-[14%] left-1/2 h-24 w-3/4 -translate-x-1/2 rounded-[100%] blur-2xl"
        style={{ background: `radial-gradient(ellipse, ${accent}33, transparent 70%)` }}
      />
      {/* base ring */}
      <div
        className="absolute bottom-[16%] left-1/2 h-2 w-2/3 -translate-x-1/2 rounded-[100%] opacity-50"
        style={{ border: `1px solid ${accent}55` }}
      />
    </div>
  );
}

/** Faint static object hint - sits behind the canvas and shows under reduced motion. */
function ShapeGlyph({ accent }: { accent: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 grid place-items-center"
    >
      <svg viewBox="0 0 100 100" className="h-2/5 w-2/5 opacity-25 motion-safe:animate-spin [animation-duration:24s]">
        <polygon
          points="50,8 88,30 88,70 50,92 12,70 12,30"
          fill="none"
          stroke={accent}
          strokeWidth="1"
        />
        <polygon
          points="50,24 74,38 74,62 50,76 26,62 26,38"
          fill="none"
          stroke={accent}
          strokeWidth="0.6"
          opacity="0.6"
        />
      </svg>
    </div>
  );
}

function CompanyMark({
  display,
  accent,
}: {
  display: Extract<DisplayObject, { type: "logo" }>;
  accent: string;
}) {
  const { label, src, tint, scale = 1, animation } = display;
  const [failed, setFailed] = useState(!src);
  if (!failed && src && animation === "spacex") {
    return (
      <AnimatedMark animation={animation} scale={scale}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={label} width={1200} height={800} onError={() => setFailed(true)} />
      </AnimatedMark>
    );
  }

  // Raster marks come white-on-dark - screen-blend
  // drops the black backing so they sit cleanly on the housing. SVG marks get
  // forced to theme white, or filled with an explicit brand tint if one is set.
  const raster = !!src && /\.(png|jpe?g|webp)$/i.test(src);
  // Glow follows the tint when present, else the entry accent.
  const glowColor = tint ?? accent;
  const glow = `drop-shadow(0 0 22px ${glowColor}80) drop-shadow(0 0 7px ${glowColor}a6)`;

  // A tinted SVG is rendered as a solid silhouette via mask so multi-colour
  // brand art collapses to one clean brand colour (green F12, red Rocket Lab)
  // that reads on the dark housing where the raw art's dark text would vanish.
  if (!failed && src && tint && !raster) {
    const mark = (
      <div
        role="img"
        aria-label={label}
        className={animation ? "h-full w-full" : "h-[46%] w-[72%]"}
        style={{
          backgroundColor: tint,
          filter: glow,
          maskImage: `url(${src})`,
          WebkitMaskImage: `url(${src})`,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskPosition: "center",
          maskSize: "contain",
          WebkitMaskSize: "contain",
        }}
      />
    );
    return animation ? (
      <AnimatedMark animation={animation} scale={scale}>{mark}</AnimatedMark>
    ) : (
      <div className="absolute inset-0 grid place-items-center px-10">{mark}</div>
    );
  }

  return (
    <div className="absolute inset-0 grid place-items-center px-10">
      {!failed && src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={label}
          onError={() => setFailed(true)}
          className={`object-contain ${
            raster ? "max-h-[90%] max-w-[100%]" : "max-h-[46%] max-w-[72%] opacity-90"
          }`}
          style={{
            transform: scale !== 1 ? `scale(${scale})` : undefined,
            ...(raster
              ? { mixBlendMode: "screen" }
              : { filter: `brightness(0) invert(1) ${glow}` }),
          }}
        />
      ) : (
        <span
          className="text-center font-display text-2xl font-bold uppercase tracking-tight text-fg/90 sm:text-3xl"
          style={{ textShadow: `0 0 26px ${accent}40` }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

function Medallion({ label, accent }: { label: string; accent: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative grid h-40 w-40 place-items-center sm:h-48 sm:w-48">
        {/* rotating accent ring */}
        <div
          className="absolute inset-0 rounded-full opacity-80 motion-safe:animate-spin [animation-duration:14s]"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${accent}, transparent 55%)`,
            WebkitMask:
              "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
          }}
        />
        {/* inner plate */}
        <div className="grid h-[82%] w-[82%] place-items-center rounded-full border border-line bg-panel/80 backdrop-blur-sm">
          <span className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
            {label}
          </span>
        </div>
        {/* tick marks */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${accent}22 0deg 1deg, transparent 1deg 30deg)`,
            WebkitMask:
              "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 6px))",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 6px))",
          }}
        />
      </div>
    </div>
  );
}
