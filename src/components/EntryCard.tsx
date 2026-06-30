import {
  Briefcase,
  Trophy,
  GraduationCap,
  Boxes,
  Play,
  FileText,
  ExternalLink,
  Globe,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import type { Entry, EntryKind, EntryLink, LinkKind } from "@/lib/types";
import { KIND_LABEL } from "@/lib/types";
import { formatRange } from "@/lib/content";
import { SpecSheet } from "@/components/ui/SpecSheet";
import { Turntable } from "@/components/three/Turntable";
import { GithubIcon } from "@/components/ui/icons";
import { ProjectLink } from "@/components/transition/ProjectLink";

const KIND_ICON: Record<EntryKind, LucideIcon> = {
  project: Boxes,
  internship: Briefcase,
  competition: Trophy,
  education: GraduationCap,
};

const LINK_ICON: Record<LinkKind, LucideIcon> = {
  demo: ExternalLink,
  repo: ExternalLink, // repo uses the inline Github mark below
  video: Play,
  doc: FileText,
  site: Globe,
  paper: FileText,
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
    <div className="carbide glint relative rounded-lg p-2.5">
      <span className="rivet absolute left-2.5 top-2.5 z-20" />
      <span className="rivet absolute right-2.5 top-2.5 z-20" />
      <span className="rivet absolute bottom-2.5 left-2.5 z-20" />
      <span className="rivet absolute right-2.5 bottom-2.5 z-20" />
      <div className="panel-inset holo-scan relative overflow-hidden rounded">
        <Turntable
          display={entry.display}
          accent={accent}
          className="h-[300px] w-full sm:h-[340px]"
        />
        {/* projector emitter at the base */}
        <span className="holo-emitter pointer-events-none absolute bottom-0 left-1/2 h-14 w-2/3 -translate-x-1/2" />
        <span className="pointer-events-none absolute left-3 top-3 z-10 font-mono text-[9px] uppercase tracking-[0.25em] text-faint">
          {KIND_LABEL[entry.kind]} · Unit
        </span>
      </div>
    </div>
  );

  return (
    <article id={entry.id} data-entry data-entry-id={entry.id} className="scroll-mt-28">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
        {/* ── text column ── */}
        <div className={flip ? "md:order-2" : "md:order-1"}>
          <Badge kind={entry.kind} accent={accent} />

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
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-faint">
            {formatRange(entry.start, entry.end)}
          </p>

          <p className="mt-5 max-w-prose leading-relaxed text-muted">
            {entry.summary}
          </p>

          <SpecSheet rows={entry.specs} className="mt-7 max-w-md" />

          {entry.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {entry.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {entry.links && entry.links.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2.5">
              {entry.links.map((l) => (
                <LinkChip key={l.label} link={l} />
              ))}
            </div>
          )}

          {href && (
            <ProjectLink
              href={href}
              accent={accent}
              display={entry.display}
              className="group mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent"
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
              className="group relative block rounded-lg ring-1 ring-transparent transition-shadow hover:ring-accent/40"
            >
              {display}
              <span className="pointer-events-none absolute bottom-5 left-5 z-20 flex items-center gap-1.5 rounded border border-accent/50 bg-bg/80 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.25em] text-accent opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                Enter ▸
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

function Badge({ kind, accent }: { kind: EntryKind; accent: string }) {
  const Icon = KIND_ICON[kind];
  return (
    <span
      className="inline-flex items-center gap-2 rounded border border-line bg-surface/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.25em]"
      style={{ color: accent }}
    >
      <Icon size={12} />
      {KIND_LABEL[kind]}
    </span>
  );
}

function LinkChip({ link }: { link: EntryLink }) {
  const Icon = LINK_ICON[link.kind ?? "site"] ?? ExternalLink;
  const mark =
    link.kind === "repo" ? <GithubIcon className="h-3.5 w-3.5" /> : <Icon size={13} />;
  const live = !!link.href && link.href !== "#";

  // Placeholder URLs render as a disabled "soon" chip - no broken navigation.
  if (!live) {
    return (
      <span
        title="Coming online"
        className="inline-flex cursor-default items-center gap-2 rounded border border-line/60 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-faint/55"
      >
        {mark}
        {link.label}
        <span className="text-[9px] tracking-[0.2em] text-faint/45">· Soon</span>
      </span>
    );
  }

  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:border-accent/50 hover:text-accent"
    >
      {mark}
      {link.label}
    </a>
  );
}
