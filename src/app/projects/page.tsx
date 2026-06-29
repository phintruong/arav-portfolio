import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { FeedSection } from "@/components/FeedSection";

export const metadata: Metadata = {
  title: "Projects — Arav Patel",
  description: "Spacecraft systems, propulsion, and engineering projects by Arav Patel.",
};

export default function ProjectsPage() {
  return (
    <div className="pt-16">
      <FeedSection
        primary
        entries={getProjects()}
        eyebrow="Filter — Projects"
        title="Projects"
        blurb="Spacecraft systems, propulsion, and the things I've built. Drag a model to inspect it; click to go aboard."
      />
    </div>
  );
}
