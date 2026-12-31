import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DisplayObject } from "@/lib/types";
import styles from "./AnimatedMark.module.css";

type MarkAnimation = NonNullable<Extract<DisplayObject, { type: "logo" }>["animation"]>;

export function AnimatedMark({
  animation,
  children,
  scale = 1,
}: {
  animation: MarkAnimation;
  children: ReactNode;
  scale?: number;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const frames = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;

    // A cached strip can finish loading before React attaches event handlers.
    frames.current?.decode().then(
      () => setReady(true),
      () => setReady(false),
    );

    // Start when the lettering is visible and reset only after a full exit.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.65) setPlaying(true);
          else if (!entry.isIntersecting) setPlaying(false);
        }
      },
      { threshold: [0, 0.65], rootMargin: "-64px 0px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`absolute inset-0 grid place-items-center px-10 [container-type:size] ${styles[animation]}`}>
      <div
        className={styles.mark}
        style={{ transform: scale !== 1 ? `scale(${scale})` : undefined }}
        data-ready={ready}
        data-playing={ready && playing}
      >
        <div className={styles.logo}>{children}</div>
        <div ref={strip} className={styles.strip} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={frames}
            className={styles.frames}
            src={`/logos/${animation}-reveal.webp`}
            alt=""
          />
        </div>
      </div>
    </div>
  );
}
