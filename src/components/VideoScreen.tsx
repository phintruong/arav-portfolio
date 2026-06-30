"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/**
 * Holographic "transmission" screen - a click-to-play YouTube facade framed in
 * the steel housing. Loads the iframe only on click for performance.
 */
export function VideoScreen({
  youtubeId,
  title,
  label = "Transmission",
}: {
  youtubeId: string;
  title: string;
  label?: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="panel relative mt-10 overflow-hidden rounded-lg p-2.5">
      <span className="rivet absolute left-2.5 top-2.5 z-20" />
      <span className="rivet absolute right-2.5 top-2.5 z-20" />
      <span className="rivet absolute bottom-2.5 left-2.5 z-20" />
      <span className="rivet absolute right-2.5 bottom-2.5 z-20" />

      <figcaption className="flex items-center justify-between px-2 pb-2 pt-0.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-faint">
          ◦ {label}
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.25em] text-accent">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
          Live Feed
        </span>
      </figcaption>

      <div className="panel-inset relative aspect-video w-full overflow-hidden rounded">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play: ${title}`}
            className="group absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`}
              alt={title}
              onError={(e) => {
                e.currentTarget.src = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
              }}
              className="absolute inset-0 h-full w-full object-cover opacity-75"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-50 mix-blend-screen"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(76,194,255,0.10) 0 1px, transparent 1px 3px)",
              }}
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-bg/20" />
            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent/60 bg-bg/50 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
              <Play size={22} className="translate-x-0.5 text-accent" fill="currentColor" />
            </span>
            <span className="absolute inset-x-4 bottom-3 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-fg/90">
              {title}
            </span>
          </button>
        )}
      </div>
    </figure>
  );
}
