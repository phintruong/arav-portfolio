import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
} from "lucide-react";
import {
  getEntry,
  getProjects,
  getProjectSlugs,
  formatRange,
} from "@/lib/content";
import { isLiveEntryLink } from "@/lib/entryLinks";
import { SpecSheet } from "@/components/ui/SpecSheet";
import { DetailDisplay } from "@/components/transition/DetailDisplay";
import { Reveal } from "@/components/ui/Reveal";
import { EntryLinkChip, EntryMediaLink } from "@/components/ui/EntryActions";
import { MediaClip } from "@/components/MediaClip";

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  return {
    title: entry ? `${entry.title} - Arav Patel` : "Project - Arav Patel",
    description: entry?.summary,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry || entry.kind !== "project") notFound();

  const accent = entry.accent ?? "#4cc2ff";
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === entry.id);
  const newer = projects[idx - 1];
  const older = projects[idx + 1];
  const liveLinks = (entry.links ?? []).filter(isLiveEntryLink);

  return (
    <article className="pt-16">
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8">
        <Link
          href="/projects"
          className="control-target meta-label group inline-flex items-center gap-2 text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>
      </div>

      {/* hero */}
      <header data-hero className="mx-auto grid max-w-6xl items-center gap-8 px-5 pt-8 sm:px-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <span
            className="meta-label inline-flex items-center gap-2 rounded border border-line bg-surface/60 px-2.5 py-1.5"
            style={{ color: accent }}
          >
            <Boxes size={12} />
            Project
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
          <p className="meta-label mt-1 text-faint">
            {formatRange(entry.start, entry.end)}
          </p>

          <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted">
            {entry.summary}
          </p>

          {liveLinks.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2.5">
              {liveLinks.map((l) => (
                <EntryLinkChip key={l.label} link={l} />
              ))}
            </div>
          )}
        </div>

        {/* display bay - the zoom landing target; click it to zoom back out */}
        <DetailDisplay
          display={entry.display}
          accent={accent}
          label="Live Model"
          listHref="/projects"
          id={entry.id}
          backLabel="Back to all projects"
        />
      </header>

      {/* overview + specs */}
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1.6fr_1fr]">
        <Reveal className="space-y-5">
          <SectionLabel>Overview</SectionLabel>
          {(entry.body ?? [entry.summary]).map((p, i) => (
            <p key={i} className="max-w-prose leading-relaxed text-muted">
              {p}
            </p>
          ))}

          {entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4">
              {entry.tags.map((t) => (
                <span
                  key={t}
                  className="meta-label rounded-full border border-line px-3 py-1.5 text-muted"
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

      {/* self-hosted clips - loops play like a gif, players wait for a click */}
      {entry.clips && entry.clips.length > 0 && (
        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <Reveal>
            <SectionLabel>Analysis &amp; Testing</SectionLabel>
            <div
              className={`mt-5 grid items-start gap-5 ${
                entry.clips.length > 1 ? "lg:grid-cols-[1fr_1.5fr]" : ""
              }`}
            >
              {entry.clips.map((clip) => (
                <MediaClip key={clip.src} clip={clip} />
              ))}
            </div>
          </Reveal>
        </div>
      )}

      {/* media & files - real links only; placeholders stay disabled in the header */}
      {liveLinks.length > 0 && (
        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <Reveal>
            <SectionLabel>Media &amp; Files</SectionLabel>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {liveLinks.map((l) => (
                <EntryMediaLink key={l.label} link={l} accent={accent} />
              ))}
            </div>
          </Reveal>
        </div>
      )}

      {/* prev / next */}
      <nav className="mx-auto grid max-w-6xl gap-3 border-t border-line px-5 py-12 sm:grid-cols-2 sm:px-8">
        {newer ? (
          <Link
            href={`/projects/${newer.id}`}
            className="control-surface group rounded-lg border border-line p-5 transition-colors hover:border-accent/50"
          >
            <span className="meta-label flex items-center gap-2 text-faint">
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
            href={`/projects/${older.id}`}
            className="control-surface group rounded-lg border border-line p-5 text-right transition-colors hover:border-accent/50"
          >
            <span className="meta-label flex items-center justify-end gap-2 text-faint">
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
    <p className="meta-label mb-1 flex items-center gap-2 text-accent">
      <span className="h-px w-6 bg-accent/60" />
      {children}
    </p>
  );
}
