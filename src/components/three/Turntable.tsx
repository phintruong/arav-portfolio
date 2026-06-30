"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { DisplayObject } from "@/lib/types";

const TurntableScene = dynamic(() => import("./TurntableScene"), { ssr: false });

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
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "250px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const is3D = display.type === "placeholder" || display.type === "model";
  const mountScene = is3D && (eager || inView) && !reduced;

  return (
    <div
      ref={ref}
      className={`relative select-none overflow-hidden ${className}`}
    >
      <Pedestal accent={accent} />

      {display.type === "emblem" && (
        <Medallion label={display.label} accent={accent} />
      )}

      {display.type === "logo" && (
        <CompanyMark
          label={display.label}
          src={display.src}
          wordmark={display.wordmark}
          accent={accent}
        />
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
          <ShapeGlyph accent={accent} />
          {mountScene && (
            <TurntableScene
              shape={display.type === "placeholder" ? display.shape : undefined}
              src={display.type === "model" ? display.src : undefined}
              accent={accent}
              interactive={interactive}
            />
          )}
        </>
      )}

      {is3D && (
        <span className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.25em] text-faint">
          <span style={{ color: accent }}>⟲</span> Drag to rotate
        </span>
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
  label,
  src,
  accent,
  wordmark = false,
}: {
  label: string;
  src?: string;
  accent: string;
  wordmark?: boolean;
}) {
  const [failed, setFailed] = useState(!src);
  const glow =
    "brightness(0) invert(1) drop-shadow(0 0 22px rgba(76,194,255,0.55)) drop-shadow(0 0 7px rgba(76,194,255,0.7))";

  // Icon + wordmark lockup (e.g. SpaceX: the X mark above the SPACEX name) so an
  // icon-only source logo still shows its name, like Rocket Lab's does.
  if (wordmark && !failed && src) {
    return (
      <div className="absolute inset-0 grid place-items-center px-10">
        <div className="flex flex-col items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            aria-hidden
            onError={() => setFailed(true)}
            className="h-11 w-auto max-w-[55%] object-contain opacity-90 sm:h-12"
            style={{ filter: glow }}
          />
          <span
            className="font-display text-3xl font-bold uppercase tracking-tight text-fg/90 sm:text-4xl"
            style={{ textShadow: `0 0 24px ${accent}55` }}
          >
            {label}
          </span>
        </div>
      </div>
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
          className="max-h-[46%] max-w-[70%] object-contain opacity-90"
          style={{ filter: glow }}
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
