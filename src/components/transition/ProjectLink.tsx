"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import type { DisplayObject } from "@/lib/types";
import { useZoom } from "./ZoomProvider";

/**
 * Project link that triggers the model-enlarge transition. Captures the clicked
 * element's rect and the model so the enlarge grows from exactly where it sits.
 * Modifier / middle clicks fall through to a normal Link (new tab, etc.).
 */
export function ProjectLink({
  href,
  accent = "#4cc2ff",
  display,
  className,
  ariaLabel,
  children,
  ...rest
}: {
  href: string;
  accent?: string;
  display: DisplayObject;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
} & Record<`data-${string}`, string | undefined>) {
  const startZoom = useZoom();
  const id = href.split("/").filter(Boolean).pop() ?? "";

  return (
    <Link
      {...rest}
      href={href}
      aria-label={ariaLabel}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        e.preventDefault();
        // Both the text action and the visual launch from the same display bay.
        const source = e.currentTarget.closest("[data-entry]")
          ?.querySelector<HTMLElement>("[data-card-display]") ?? e.currentTarget;
        let r = source.getBoundingClientRect();
        // On a stacked layout the text action can sit above an offscreen model.
        // Bring the same source bay into view before capturing the transition.
        if (r.top > window.innerHeight - 80 || r.bottom < 80) {
          source.scrollIntoView({ block: "center", behavior: "instant" });
          r = source.getBoundingClientRect();
        }
        startZoom({
          mode: "in",
          href,
          id,
          rect: { left: r.left, top: r.top, width: r.width, height: r.height },
          accent,
          display,
        });
      }}
    >
      {children}
    </Link>
  );
}
