import { getAllEntries } from "@/lib/content";
import { Hero } from "@/components/Hero";
import { FeedSection } from "@/components/FeedSection";

export default function Home() {
  return (
    <>
      <Hero />
      <FeedSection
        entries={getAllEntries()}
        eyebrow="Career Log — Chronological"
        title="Everything, in order"
        blurb="Projects, internships, and competitions — newest first. Each one is a vehicle: drag the model to look around, click to go aboard."
      />
    </>
  );
}
