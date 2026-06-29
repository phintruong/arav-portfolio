import type { Metadata } from "next";
import { getExperience } from "@/lib/content";
import { FeedSection } from "@/components/FeedSection";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Experience - Arav Patel",
  description:
    "Internships and experience by Arav Patel - SpaceX, Rocket Lab, and more.",
};

export default function ExperiencePage() {
  const experience = getExperience();
  return (
    <>
      <PageHero
        variant="experience"
        eyebrow="Filter - Experience"
        title="Experience"
        blurb="Internships at SpaceX, Rocket Lab, and beyond - where the engineering met real hardware and tight timelines."
        stats={[
          { label: "Roles", value: String(experience.length).padStart(2, "0") },
          { label: "Next", value: "SpaceX · 2026" },
          { label: "Field", value: "Propulsion · Build" },
        ]}
      />
      <FeedSection hideHeader entries={experience} />
    </>
  );
}
