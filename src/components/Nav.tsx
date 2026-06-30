"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { site } from "@/lib/site";

/** Delta-wing monogram - an aerospace nod that isn't a rocket. */
function Monogram() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" fill="none" aria-hidden>
      <path
        d="M16 4 L28 27 L16 21.5 L4 27 Z"
        stroke="var(--color-accent)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="14.5" r="1.5" fill="var(--color-accent)" />
    </svg>
  );
}

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#04060a] bg-[#0e1218]/85 shadow-[inset_0_1px_0_rgba(150,178,215,0.12),0_2px_12px_rgba(0,0,0,0.55)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5"
        >
          <Monogram />
          <span className="font-display text-sm font-semibold uppercase tracking-[0.28em]">
            Arav Patel
          </span>
        </Link>

        {/* desktop */}
        <nav className="hidden items-center gap-8 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              target={"external" in item ? "_blank" : undefined}
              rel={"external" in item ? "noreferrer" : undefined}
              className={`group relative font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
                isActive(item.href) ? "text-accent" : "text-muted hover:text-fg"
              }`}
            >
              {item.label}
              <span
                className={`absolute -bottom-1.5 left-0 h-px bg-accent transition-all duration-300 ${
                  isActive(item.href) ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          ))}
        </nav>

        {/* mobile toggle */}
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="grid h-9 w-9 place-items-center rounded border border-line text-muted transition-colors hover:text-accent md:hidden"
        >
          {open ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {/* mobile menu */}
      {open && (
        <nav className="border-t border-line bg-bg/95 px-5 py-2 backdrop-blur-md md:hidden">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              target={"external" in item ? "_blank" : undefined}
              rel={"external" in item ? "noreferrer" : undefined}
              className={`block border-b border-line/60 py-3.5 font-mono text-sm uppercase tracking-[0.2em] last:border-b-0 ${
                isActive(item.href) ? "text-accent" : "text-muted"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
    </header>
  );
}
