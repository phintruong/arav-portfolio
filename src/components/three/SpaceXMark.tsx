import { useEffect, useRef, useState } from "react";
import styles from "./SpaceXMark.module.css";

export function SpaceXMark({
  src,
  label,
  scale,
  onError,
}: {
  src: string;
  label: string;
  scale: number;
  onError: () => void;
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

    // Watch the lettering inside the padded image. A small scroll back over
    // the start threshold shouldn't interrupt the pass or start it over.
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
    <div className="absolute inset-0 grid place-items-center px-10 mix-blend-screen [container-type:size]">
      <div
        className={styles.mark}
        style={{ transform: `scale(${scale})` }}
        data-ready={ready}
        data-playing={ready && playing}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.logo}
          src={src}
          alt={label}
          width={1200}
          height={800}
          onError={onError}
        />
        <div ref={strip} className={styles.strip} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={frames}
            className={styles.frames}
            src="/logos/spacex-reveal.webp"
            alt=""
          />
        </div>
      </div>
    </div>
  );
}
