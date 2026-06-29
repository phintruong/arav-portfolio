"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { useZoom } from "./ZoomProvider";

/**
 * Project link that triggers the zoom-into-page transition. Captures the
 * clicked element's rect so the warp grows from exactly where the model sits.
 * Modifier-clicks (new tab) and middle-clicks fall through to normal Link.
 */
export function ProjectLink({
  href,
  accent = "#4cc2ff",
  className,
  ariaLabel,
  children,
}: {
  href: string;
  accent?: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const startZoom = useZoom();

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return; // let the browser open a new tab etc.
        }
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        startZoom(
          href,
          { left: r.left, top: r.top, width: r.width, height: r.height },
          accent,
        );
      }}
    >
      {children}
    </Link>
  );
}
