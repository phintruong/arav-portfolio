"use client";

import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { site } from "@/lib/site";
import { GraphicsBoundary } from "@/components/GraphicsBoundary";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export function Hero() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "12% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) return;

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
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-10 pt-24 sm:pb-14 short:pb-8 short:pt-20"
    >
      <div className="absolute inset-0 lg:left-[28%]">
        {sceneReady && inView && !reduced ? (
          <GraphicsBoundary fallback={<StaticCore />}>
            <HeroScene />
          </GraphicsBoundary>
        ) : (
          <StaticCore />
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/35 via-bg/10 to-bg" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, color-mix(in oklch, var(--color-bg) 96%, transparent) 0%, color-mix(in oklch, var(--color-bg) 74%, transparent) 46%, transparent 82%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="max-w-4xl">
          <p className="meta-label mb-6 flex short:mb-4 items-center gap-2.5 text-accent">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
            Aerospace engineer · System online
          </p>

          <h1 className="font-display text-[clamp(3.5rem,15vw,7rem)] font-bold uppercase leading-[0.86] tracking-[-0.055em] sm:text-[7.5rem] lg:text-[8.5rem] short:text-[min(8.5rem,17svh)]">
            {site.firstName}
            <span className="block text-accent [text-shadow:0_0_40px_rgba(76,194,255,0.35)]">
              {site.lastName}
            </span>
          </h1>

          <p className="mt-7 max-w-2xl short:mt-5 text-balance text-lg leading-relaxed text-fg/90 sm:text-xl">
            {site.positioning}
          </p>

          <div className="mt-7 flex flex-wrap gap-3 short:mt-5">
            <a
              href="#log"
              className="control-target control-surface meta-label inline-flex items-center gap-2 rounded border border-accent bg-accent px-4 text-bg transition-colors hover:bg-fg"
            >
              View engineering work
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="View résumé, PDF, opens in a new tab"
              className="control-target control-surface meta-label inline-flex items-center gap-2 rounded border border-line bg-surface/70 px-4 text-fg transition-colors hover:border-accent/60 hover:text-accent"
            >
              <FileText size={16} aria-hidden="true" />
              View résumé
              <span className="external-mark">
                PDF <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>

        <dl className="mt-10 grid short:mt-6 max-w-5xl gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-3">
          {site.proofPoints.map((point) => (
            <div key={point.label} className="bg-bg/90 px-4 py-4 backdrop-blur-sm sm:px-5">
              <dt className="meta-label text-faint">{point.label}</dt>
              <dd className="mt-1 font-display text-sm font-semibold uppercase tracking-tight text-fg sm:text-base">
                {point.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute bottom-5 right-5 hidden items-center gap-2 sm:flex">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-faint/70">
          Scroll to career record
        </span>
        <span className="h-px w-10 bg-gradient-to-r from-accent to-transparent" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden sm:block">
        <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-steel-edge/40 to-transparent" />
        <div className="mx-auto flex max-w-6xl justify-center gap-12">
          {Array.from({ length: 5 }).map((_, index) => (
            <span key={index} className="rivet -translate-y-1/2" />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Static fallback for reduced motion, offscreen pause, and initial loading. */
function StaticCore() {
  return (
    <div className="grid h-full w-full place-items-center">
      <svg viewBox="0 0 200 200" className="h-72 w-72 opacity-30 sm:h-[28rem] sm:w-[28rem]">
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
