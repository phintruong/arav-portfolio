import {
  Briefcase,
  Trophy,
  GraduationCap,
  Boxes,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { Entry, EntryKind } from "@/lib/types";
import { KIND_LABEL } from "@/lib/types";
import { formatRange } from "@/lib/content";
import { SpecSheet } from "@/components/ui/SpecSheet";
import { DisplayBay } from "@/components/DisplayBay";
import { EntryLinkChip } from "@/components/ui/EntryActions";
import { ProjectLink } from "@/components/transition/ProjectLink";

const KIND_ICON: Record<EntryKind, LucideIcon> = {
  project: Boxes,
  internship: Briefcase,
  competition: Trophy,
  education: GraduationCap,
};

const ACCENT = "#4cc2ff";

export function EntryCard({ entry, flip = false }: { entry: Entry; flip?: boolean }) {
  const accent = entry.accent ?? ACCENT;
  const href =
    entry.kind === "project"
      ? `/projects/${entry.id}`
      : entry.kind === "internship" || entry.kind === "competition"
        ? `/experience/${entry.id}`
        : undefined;

  const display = (
    <DisplayBay
      display={entry.display}
      accent={accent}
      label={`${KIND_LABEL[entry.kind]} · Unit`}
      heightClass="h-[300px] sm:h-[340px]"
    />
  );

  return (
    <article
      id={entry.id}
      data-entry
      data-entry-id={entry.id}
      className="scroll-mt-28"
      style={
        {
          contentVisibility: "auto",
          containIntrinsicSize: "760px",
        } as CSSProperties
      }
    >
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
        {/* ── text column ── */}
        <div className={flip ? "md:order-2" : "md:order-1"}>
          <Badge kind={entry.kind} color={badgeColor(entry)} />

          <h3 className="mt-4 font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl">
            {entry.title}
          </h3>

          {entry.org && (
            <p className="mt-2 text-sm text-fg/80">
              {entry.org}
              {entry.location && (
                <span className="text-faint"> · {entry.location}</span>
              )}
            </p>
          )}
          <p className="meta-label mt-1 text-faint">
            {formatRange(entry.start, entry.end)}
          </p>

          <p className="mt-5 max-w-prose leading-relaxed text-muted">
            {entry.summary}
          </p>

          {/* Feed cards show a capped spec/tag set so blocks stay balanced in
              height (Rocket Lab has the most); detail pages show the full list. */}
          <SpecSheet rows={entry.specs.slice(0, 4)} className="mt-7 max-w-md" />

          {entry.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {entry.tags.slice(0, 5).map((t) => (
                <span
                  key={t}
                  className="meta-label rounded-full border border-line px-3 py-1.5 text-muted"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {entry.links && entry.links.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2.5">
              {entry.links.map((l) => (
                <EntryLinkChip key={l.label} link={l} />
              ))}
            </div>
          )}

          {href && (
            <ProjectLink
              href={href}
              accent={accent}
              display={entry.display}
              className="control-target group mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent"
            >
              {entry.kind === "project" ? "Explore project" : "Explore role"}
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </ProjectLink>
          )}
        </div>

        {/* ── display column ── */}
        <div className={flip ? "md:order-1" : "md:order-2"}>
          {href ? (
            <ProjectLink
              href={href}
              accent={accent}
              display={entry.display}
              ariaLabel={`Open ${entry.title}`}
              data-card-display={entry.id}
              className="group relative block rounded-lg ring-1 ring-transparent transition-shadow hover:ring-accent/40"
            >
              {display}
              <span className="meta-label pointer-events-none absolute bottom-4 left-4 z-20 flex min-h-8 items-center gap-1.5 rounded border border-accent/50 bg-bg/85 px-2.5 text-accent backdrop-blur-sm">
                View details <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </ProjectLink>
          ) : (
            display
          )}
        </div>
      </div>
    </article>
  );
}
// The kind badge follows the entry's brand mark when it has one: a tinted logo
// (Rocket Lab red, F12 green) colors the badge to match, so the icon reads as
// that company. Everything else falls back to the entry accent.
function badgeColor(entry: Entry): string {
  if (entry.display.type === "logo" && entry.display.tint) {
    return entry.display.tint;
  }
  return entry.accent ?? ACCENT;
}

function Badge({ kind, color }: { kind: EntryKind; color: string }) {
  const Icon = KIND_ICON[kind];
  return (
    <span
      className="meta-label inline-flex items-center gap-2 rounded border border-line bg-surface/60 px-2.5 py-1.5"
      style={{ color }}
    >
      <Icon size={12} />
      {KIND_LABEL[kind]}
    </span>
  );
}
