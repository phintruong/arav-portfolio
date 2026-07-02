"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export function Hero() {
  const [reduced, setReduced] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);

    if (media.matches) return;

    const win = window as Window & {
      requestIdleCallback?: (
        callback: IdleRequestCallback,
        options?: IdleRequestOptions,
      ) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (win.requestIdleCallback) {
      const handle = win.requestIdleCallback(() => setSceneReady(true), {
        timeout: 900,
      });
      return () => win.cancelIdleCallback?.(handle);
    }

    const handle = window.setTimeout(() => setSceneReady(true), 350);
    return () => window.clearTimeout(handle);
  }, []);

  return (
    <section id="hero" className="relative flex min-h-[92vh] items-center justify-center overflow-hidden">
      {/* 3D centerpiece (or static fallback) */}
      <div className="absolute inset-0">
        {sceneReady && !reduced ? <HeroScene /> : <StaticCore />}
      </div>

      {/* legibility vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/20 via-transparent to-bg" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 33% 30% at 50% 46%, rgba(5,5,7,0.6), transparent 72%)",
        }}
      />

      {/* text */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <p className="mb-7 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
          System Online
        </p>

        <h1 className="font-display text-6xl font-bold uppercase leading-[0.92] tracking-tight sm:text-8xl lg:text-[8.5rem]">
          {site.firstName}
          <span className="block text-accent [text-shadow:0_0_40px_rgba(76,194,255,0.35)]">
            {site.lastName}
          </span>
        </h1>

        <p className="mt-7 font-mono text-xs uppercase tracking-[0.35em] text-muted sm:text-sm">
          {site.role}
        </p>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-faint">
          {site.tagline}
        </p>

        <div className="mt-12 flex flex-col items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-faint">
            Scroll
          </span>
          <span className="h-10 w-px bg-gradient-to-b from-accent to-transparent motion-safe:animate-pulse" />
        </div>
      </div>

      {/* coordinate decals */}
      <span className="absolute bottom-6 left-6 hidden font-mono text-[10px] uppercase tracking-[0.25em] text-faint sm:block">
        Go for launch
      </span>
      <span className="absolute bottom-6 right-6 hidden font-mono text-[10px] uppercase tracking-[0.25em] text-faint sm:block">
        PORTFOLIO · v0.2
      </span>

      {/* mounting seam into the chassis below */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden sm:block">
        <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-steel-edge/40 to-transparent" />
        <div className="mx-auto flex max-w-6xl justify-center gap-12">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className="rivet -translate-y-1/2" />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Static, motion-safe fallback core for reduced-motion users. */
function StaticCore() {
  return (
    <div className="grid h-full w-full place-items-center">
      <svg viewBox="0 0 200 200" className="h-72 w-72 opacity-40">
        <polygon
          points="100,20 170,60 170,140 100,180 30,140 30,60"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="1"
        />
        <polygon
          points="100,55 142,80 142,125 100,150 58,125 58,80"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="0.7"
          opacity="0.6"
        />
        <circle cx="100" cy="100" r="92" fill="none" stroke="var(--color-accent)" strokeWidth="0.4" opacity="0.4" />
      </svg>
    </div>
  );
}
