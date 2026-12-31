"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRef } from "react";
import { DisplayBay } from "@/components/DisplayBay";
import { useZoom } from "@/components/transition/ZoomProvider";
import type { DisplayObject } from "@/lib/types";

/**
 * Detail-page display and its explicit reverse-navigation control. The model
 * surface is drag-only, so rotating hardware can never trigger navigation.
 */
export function DetailDisplay({
  display,
  accent,
  label,
  listHref,
  id,
  backLabel,
  heightClass = "h-[360px] sm:h-[440px]",
}: {
  display: DisplayObject;
  accent: string;
  label?: string;
  listHref: string;
  id: string;
  backLabel: string;
  heightClass?: string;
}) {
  const run = useZoom();
  const ref = useRef<HTMLDivElement>(null);

  const exit = () => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    run({
      mode: "out",
      href: listHref,
      id,
      rect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      accent,
      display,
    });
  };

  return (
    <div className="relative">
      <div ref={ref} data-zoom-display>
        <DisplayBay
          display={display}
          accent={accent}
          label={label}
          interactive
          heightClass={heightClass}
        />
      </div>
      <Link
        href={listHref}
        onClick={(event) => {
          if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
          ) {
            return;
          }
          event.preventDefault();
          exit();
        }}
        className="control-target control-surface meta-label mt-3 inline-flex items-center gap-2 rounded border border-line bg-surface/60 px-3 text-muted transition-colors hover:border-accent/50 hover:text-accent"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        {backLabel}
      </Link>
    </div>
  );
}
