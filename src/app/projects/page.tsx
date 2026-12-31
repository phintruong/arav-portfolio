import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { FeedSection } from "@/components/FeedSection";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Projects - Arav Patel",
  description: "Spacecraft systems, propulsion, and engineering projects by Arav Patel.",
};

export default function ProjectsPage() {
  const projects = getProjects();
  return (
    <>
      <PageHero
        variant="projects"
        eyebrow="Filter - Projects"
        title="Projects"
        blurb="Spacecraft systems, propulsion, and autonomous hardware. Open a record for the full build story; drag available models to inspect them."
        stats={[
          { label: "Documented builds", value: String(projects.length).padStart(2, "0") },
          { label: "Domains", value: "Propulsion · GNC · Structures" },
          { label: "Method", value: "Design → Test → Fly" },
        ]}
      />
      <FeedSection hideHeader showTimeline entries={projects} />
    </>
  );
}
