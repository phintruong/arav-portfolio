import type { Metadata } from "next";
import { getExperience, formatDuration } from "@/lib/content";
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
        blurb="Engineering experience at SpaceX, Rocket Lab, and F12.net, from manufacturing and tooling to hardware reliability."
        stats={[
          { label: "Roles", value: String(experience.length).padStart(2, "0") },
          { label: "Experience", value: formatDuration() },
          { label: "Field", value: "Propulsion · Structures · Manufacturing" },
        ]}
      />
      <FeedSection hideHeader showTimeline entries={experience} />
    </>
  );
}
