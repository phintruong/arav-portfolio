import type { Metadata } from "next";
import { getExperience } from "@/lib/content";
import { FeedSection } from "@/components/FeedSection";

export const metadata: Metadata = {
  title: "Experience — Arav Patel",
  description: "Internships and competitions by Arav Patel, aerospace engineering @ TMU.",
};

export default function ExperiencePage() {
  return (
    <div className="pt-16">
      <FeedSection
        primary
        entries={getExperience()}
        eyebrow="Filter — Experience"
        title="Experience"
        blurb="Internships at SpaceX, Rocket Lab, and beyond — where the engineering met real hardware and tight timelines."
      />
    </div>
  );
}
