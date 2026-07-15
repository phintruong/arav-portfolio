import { getTimelineEntries } from "@/lib/content";
import { Hero } from "@/components/Hero";
import { FeedSection } from "@/components/FeedSection";

export default function Home() {
  return (
    <>
      <Hero />
      <FeedSection
        entries={getTimelineEntries()}
        showTimeline
        eyebrow="Career Log · Chronological"
        title="Engineering Work & Experience"
        blurb="Projects and roles, newest first. Open any record for the full engineering story; drag available 3D models to inspect the hardware."
      />
    </>
  );
}
