import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Play,
  FileText,
  ExternalLink,
  Globe,
  Briefcase,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import {
  getEntry,
  getExperience,
  getExperienceSlugs,
  formatRange,
} from "@/lib/content";
import type { EntryLink, LinkKind } from "@/lib/types";
import { KIND_LABEL } from "@/lib/types";
import { SpecSheet } from "@/components/ui/SpecSheet";
import { DetailDisplay } from "@/components/transition/DetailDisplay";
import { Reveal } from "@/components/ui/Reveal";
import { VideoScreen } from "@/components/VideoScreen";
import { GithubIcon } from "@/components/ui/icons";

const MEDIA_ICON: Record<LinkKind, LucideIcon> = {
  demo: ExternalLink,
  repo: ExternalLink,
  video: Play,
  doc: FileText,
  site: Globe,
  paper: FileText,
};

export function generateStaticParams() {
  return getExperienceSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  return {
    title: entry ? `${entry.title} - Arav Patel` : "Experience - Arav Patel",
    description: entry?.summary,
  };
}

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry || (entry.kind !== "internship" && entry.kind !== "competition")) {
    notFound();
  }

  const accent = entry.accent ?? "#4cc2ff";
  const all = getExperience();
  const idx = all.findIndex((e) => e.id === entry.id);
  const newer = all[idx - 1];
  const older = all[idx + 1];
  const liveLinks = (entry.links ?? []).filter((l) => l.href && l.href !== "#");
  const Badge = entry.kind === "competition" ? Trophy : Briefcase;
  // Badge follows the brand mark when the entry has a tinted logo (Rocket Lab
  // red, F12 green), matching the feed card; else the entry accent.
  const badgeColor =
    entry.display.type === "logo" && entry.display.tint
      ? entry.display.tint
      : accent;

  return (
    <article className="pt-16">
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8">
        <Link
          href="/experience"
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
          All experience
        </Link>
      </div>

      {/* hero */}
      <header data-hero className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-8 sm:px-8 md:grid-cols-2 md:gap-14">
        <div>
          <span
            className="inline-flex items-center gap-2 rounded border border-line bg-surface/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.25em]"
            style={{ color: badgeColor }}
          >
            <Badge size={12} />
            {KIND_LABEL[entry.kind]}
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold uppercase leading-[1.02] tracking-tight sm:text-6xl">
            {entry.title}
          </h1>

          {entry.org && (
            <p className="mt-3 text-fg/80">
              {entry.org}
              {entry.location && <span className="text-faint"> · {entry.location}</span>}
            </p>
          )}
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-faint">
            {formatRange(entry.start, entry.end)}
          </p>

          <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted">
            {entry.summary}
          </p>

          {entry.links && entry.links.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2.5">
              {entry.links.map((l) => (
                <ChipLink key={l.label} link={l} />
              ))}
            </div>
          )}
        </div>

        {/* display bay - the zoom landing target; click it to zoom back out */}
        <DetailDisplay
          display={entry.display}
          accent={accent}
          label={entry.org ?? KIND_LABEL[entry.kind]}
          listHref="/experience"
          id={entry.id}
        />
      </header>

      {/* roles (multi-team) or a single overview */}
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1.6fr_1fr]">
        <Reveal className="space-y-10">
          {entry.roles && entry.roles.length > 0 ? (
            entry.roles.map((role) => (
              <section key={role.title} className="space-y-3">
                <SectionLabel>{role.title}</SectionLabel>
                {role.summary && (
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
                    {role.summary}
                  </p>
                )}
                <ul className="space-y-2.5 pt-1">
                  {role.body.map((b, i) => (
                    <li key={i} className="flex gap-3 leading-relaxed text-muted">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rotate-45"
                        style={{ background: accent }}
                      />
                      {b}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <section className="space-y-5">
              <SectionLabel>Overview</SectionLabel>
              {(entry.body ?? [entry.summary]).map((p, i) => (
                <p key={i} className="max-w-prose leading-relaxed text-muted">
                  {p}
                </p>
              ))}
            </section>
          )}

          {entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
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
        </Reveal>

        <Reveal delay={0.1}>
          <SectionLabel>Specifications</SectionLabel>
          <SpecSheet rows={entry.specs} className="mt-2" />
        </Reveal>
      </div>

      {/* major work, intentionally separated from the longer role narrative */}
      {entry.majorTasks && entry.majorTasks.length > 0 && (
        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <Reveal>
            <SectionLabel>Major Projects &amp; Tasks</SectionLabel>
            <ol className="mt-6 border-b border-line">
              {entry.majorTasks.map((task, index) => (
                <li
                  key={task.title}
                  className="grid gap-3 border-t border-line py-5 sm:grid-cols-[3rem_minmax(0,0.72fr)_minmax(0,1.28fr)] sm:items-start sm:gap-6"
                >
                  <span className="font-mono text-[10px] tracking-[0.24em] text-accent/80">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-display text-base font-semibold uppercase leading-tight tracking-tight text-fg">
                    {task.title}
                  </h2>
                  <p className="max-w-prose leading-relaxed text-muted">
                    {task.detail}
                  </p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      )}

      {/* video */}
      {entry.video && (
        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <Reveal>
            <SectionLabel>Video</SectionLabel>
            <VideoScreen
              youtubeId={entry.video.youtubeId}
              title={entry.video.title}
              label={`Video · ${entry.org ?? entry.title}`}
            />
          </Reveal>
        </div>
      )}

      {/* media & files - real links only */}
      {liveLinks.length > 0 && (
        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <Reveal>
            <SectionLabel>Media &amp; Files</SectionLabel>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {liveLinks.map((l) => (
                <MediaLink key={l.label} link={l} accent={accent} />
              ))}
            </div>
          </Reveal>
        </div>
      )}

      {/* prev / next */}
      <nav className="mx-auto grid max-w-6xl gap-3 border-t border-line px-5 py-12 sm:grid-cols-2 sm:px-8">
        {newer ? (
          <Link
            href={`/experience/${newer.id}`}
            className="group rounded-lg border border-line p-5 transition-colors hover:border-accent/50"
          >
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-faint">
              <ArrowLeft size={12} /> Newer
            </span>
            <span className="mt-2 block font-display text-lg font-semibold uppercase tracking-tight group-hover:text-accent">
              {newer.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {older && (
          <Link
            href={`/experience/${older.id}`}
            className="group rounded-lg border border-line p-5 text-right transition-colors hover:border-accent/50"
          >
            <span className="flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-faint">
              Older <ArrowRight size={12} />
            </span>
            <span className="mt-2 block font-display text-lg font-semibold uppercase tracking-tight group-hover:text-accent">
              {older.title}
            </span>
          </Link>
        )}
      </nav>
    </article>
  );
}

/* ── helpers ────────────────────────────────────────────────── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
      <span className="h-px w-6 bg-accent/60" />
      {children}
    </p>
  );
}

function ChipLink({ link }: { link: EntryLink }) {
  const Icon = MEDIA_ICON[link.kind ?? "site"] ?? ExternalLink;
  const mark =
    link.kind === "repo" ? <GithubIcon className="h-3.5 w-3.5" /> : <Icon size={13} />;
  const live = !!link.href && link.href !== "#";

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

function MediaLink({ link, accent }: { link: EntryLink; accent: string }) {
  const Icon = MEDIA_ICON[link.kind ?? "site"] ?? ExternalLink;
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      className="group flex items-center justify-between gap-4 rounded-lg border border-line bg-surface/40 px-5 py-4 transition-colors hover:border-accent/50 hover:bg-surface/70"
    >
      <span className="flex items-center gap-3">
        <span
          className="grid h-9 w-9 place-items-center rounded border border-line text-muted transition-colors group-hover:text-accent"
          style={{ borderColor: `${accent}33` }}
        >
          {link.kind === "repo" ? (
            <GithubIcon className="h-4 w-4" />
          ) : (
            <Icon size={16} />
          )}
        </span>
        <span>
          <span className="block text-sm font-medium text-fg">{link.label}</span>
          <span className="block font-mono text-[10px] uppercase tracking-wider text-faint">
            {link.kind ?? "link"}
          </span>
        </span>
      </span>
      <ArrowUpRight
        size={16}
        className="text-faint transition-colors group-hover:text-accent"
      />
    </a>
  );
}
