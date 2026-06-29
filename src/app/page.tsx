import { getAllEntries, railYear } from "@/lib/content";
import { Hero } from "@/components/Hero";
import { EntryCard } from "@/components/EntryCard";
import { Reveal } from "@/components/ui/Reveal";
import { TimelineRail, type RailNode } from "@/components/TimelineRail";

export default function Home() {
  const entries = getAllEntries();
  const nodes: RailNode[] = entries.map((e) => ({
    id: e.id,
    year: railYear(e),
    title: e.title,
    kind: e.kind,
  }));

  return (
    <>
      <Hero />
      <TimelineRail nodes={nodes} />

      <section
        id="log"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 lg:pl-28 xl:pl-36"
      >
        <Reveal>
          <header className="mb-16 border-b border-line pb-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-accent">
              ◦ Career Log — Chronological
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">
              Everything, in order
            </h2>
            <p className="mt-4 max-w-xl text-muted">
              Projects, internships, and competitions — newest first. Each one is
              a vehicle; drag the model to look around, click to go aboard.
            </p>
          </header>
        </Reveal>

        <div className="space-y-28 lg:space-y-40">
          {entries.map((entry, i) => (
            <Reveal key={entry.id}>
              <EntryCard entry={entry} flip={i % 2 === 1} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
