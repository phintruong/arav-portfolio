"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import type { EntryClip } from "@/lib/types";

/**
 * Self-hosted clip in the same steel housing as <VideoScreen>. Two behaviours:
 * a "loop" plays silently like a gif (only while on screen, and never under
 * reduced motion), while a "player" waits behind its poster until asked, so no
 * video bytes are fetched before then.
 */
export function MediaClip({ clip }: { clip: EntryClip }) {
  const loop = clip.mode === "loop";
  const reduced = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const autoLoop = loop && !reduced;

  useEffect(() => {
    const el = video.current;
    if (!el || !autoLoop) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoLoop]);

  return (
    <figure className="panel relative overflow-hidden rounded-lg p-2.5">
      <span className="rivet absolute left-2.5 top-2.5 z-20" />
      <span className="rivet absolute right-2.5 top-2.5 z-20" />
      <span className="rivet absolute bottom-2.5 left-2.5 z-20" />
      <span className="rivet absolute right-2.5 bottom-2.5 z-20" />

      <figcaption className="flex items-center justify-between gap-3 px-2 pb-2 pt-0.5">
        <span className="meta-label text-faint">◦ {clip.label}</span>
        <span className="meta-label flex items-center gap-1.5 text-accent">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
          {loop ? "Looping" : "Recorded"}
        </span>
      </figcaption>

      <div
        className="panel-inset relative w-full overflow-hidden rounded"
        style={{ aspectRatio: clip.aspect }}
      >
        {loop ? (
          <video
            ref={video}
            className="absolute inset-0 h-full w-full object-contain"
            src={clip.src}
            poster={clip.poster}
            aria-label={clip.title}
            muted
            loop
            playsInline
            preload="metadata"
            controls={!autoLoop}
          />
        ) : playing ? (
          <video
            className="absolute inset-0 h-full w-full bg-black object-contain"
            src={clip.src}
            poster={clip.poster}
            aria-label={clip.title}
            controls
            autoPlay
            playsInline
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play: ${clip.title}`}
            className="group absolute inset-0"
          >
            {clip.poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={clip.poster}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-80"
              />
            )}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-bg/20" />
            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent/60 bg-bg/50 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
              <Play size={22} className="translate-x-0.5 text-accent" fill="currentColor" />
            </span>
            <span className="meta-label absolute inset-x-4 bottom-3 text-left text-fg/90">
              {clip.title}
            </span>
          </button>
        )}
      </div>

      {clip.caption && (
        <p className="px-2 pb-1 pt-3 text-sm leading-relaxed text-muted">{clip.caption}</p>
      )}
    </figure>
  );
}
