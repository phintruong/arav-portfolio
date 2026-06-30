import { railYear } from "@/lib/content";
import type { Entry } from "@/lib/types";
import { EntryCard } from "@/components/EntryCard";
import { Chassis } from "@/components/Chassis";
import { VideoScreen } from "@/components/VideoScreen";
import { Reveal } from "@/components/ui/Reveal";
import { TimelineRail, type RailNode } from "@/components/TimelineRail";

/**
 * Shared timeline feed: the left rail + a header + the alternating entry cards.
 * The home page and the filtered /projects and /experience pages all render
 * this with different slices - the nav tabs act as filters over one component.
 */
export function FeedSection({
  entries,
  eyebrow = "",
  title = "",
  blurb,
  primary = false,
  hideHeader = false,
}: {
  entries: Entry[];
  eyebrow?: string;
  title?: string;
  blurb?: string;
  /** Use the title as the page's <h1> (filtered pages) vs an <h2> (home). */
  primary?: boolean;
  /** Skip the built-in header when a PageHero already provides the title. */
  hideHeader?: boolean;
}) {
  const Heading = primary ? "h1" : "h2";
  const nodes: RailNode[] = entries.map((e) => ({
    id: e.id,
    year: railYear(e),
    title: e.title,
    kind: e.kind,
  }));

  return (
    <>
      <TimelineRail nodes={nodes} />

      <section
        id="log"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 lg:pl-28 xl:pl-36"
      >
        {!hideHeader && (
          <Reveal>
            <header className="mb-16 border-b border-line pb-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-accent">
                  ◦ {eyebrow}
                </p>
                <Heading className="mt-4 font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">
                  {title}
                </Heading>
              </div>
              <p className="hidden whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.25em] text-faint sm:block">
                {String(entries.length).padStart(2, "0")} Records
              </p>
            </div>
            {blurb && <p className="mt-4 max-w-xl text-muted">{blurb}</p>}
            </header>
          </Reveal>
        )}

        {entries.length === 0 ? (
          <p className="py-20 text-center font-mono text-sm uppercase tracking-[0.2em] text-faint">
            No records yet.
          </p>
        ) : (
          <div className="space-y-32 lg:space-y-44">
            {entries.map((entry, i) => (
              <Reveal key={entry.id}>
                <Chassis bay={`Bay-${String(i + 1).padStart(2, "0")}`}>
                  <EntryCard entry={entry} flip={i % 2 === 1} />
                </Chassis>
                {entry.video && (
                  <div className="mt-12">
                    <VideoScreen
                      youtubeId={entry.video.youtubeId}
                      title={entry.video.title}
                      label={`Transmission · ${entry.org ?? entry.title}`}
                    />
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
