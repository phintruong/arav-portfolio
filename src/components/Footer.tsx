import Link from "next/link";
import { type ComponentType } from "react";
import { ArrowUpRight } from "lucide-react";
import { site, type SocialKind } from "@/lib/site";
import { GithubIcon, LinkedinIcon, MailIcon } from "@/components/ui/icons";

const ICONS: Record<SocialKind, ComponentType<{ className?: string }>> = {
  email: MailIcon,
  github: GithubIcon,
  linkedin: LinkedinIcon,
};

export function Footer() {
  return (
    <footer className="relative z-10 mt-32 border-t border-line">
      {/* mounting rail: the footer panel bolted onto the chassis */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-px hidden sm:block">
        <div className="mx-auto flex max-w-7xl justify-between px-8">
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} className="rivet -translate-y-1/2" />
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.6fr_1fr_1.3fr]">
        <div>
          <p className="font-display text-lg font-semibold uppercase tracking-[0.2em]">
            Arav Patel
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            {site.tagline}
          </p>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.25em] text-faint">
            {site.role}
          </p>
        </div>

        <div>
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-faint">
            Navigate
          </p>
          <ul className="space-y-2.5">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  target={"external" in item ? "_blank" : undefined}
                  rel={"external" in item ? "noreferrer" : undefined}
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-faint">
            Contact
          </p>
          <ul className="space-y-2.5">
            {site.socials.map((s) => {
              const Icon = ICONS[s.kind];
              return (
                <li key={s.kind}>
                  <a
                    href={s.href}
                    target={s.kind === "email" ? undefined : "_blank"}
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2.5 text-sm text-muted transition-colors hover:text-accent"
                  >
                    <Icon className="h-[15px] w-[15px] text-faint transition-colors group-hover:text-accent" />
                    {s.handle}
                    <ArrowUpRight
                      size={12}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 sm:flex-row sm:px-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-faint">
            © 2026 Arav Patel - All systems nominal
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-faint">
            Built with Next.js · Deployed on Vercel
          </p>
        </div>
      </div>
    </footer>
  );
}
