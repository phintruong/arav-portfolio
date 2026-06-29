/**
 * Profile + site config. Single source of truth for identity, nav, and
 * contact. PLACEHOLDER values (email / socials / resume) — Arav to replace.
 */

export type SocialKind = "email" | "github" | "linkedin";

export interface Social {
  kind: SocialKind;
  label: string;
  handle: string;
  href: string;
}

export const site = {
  name: "Arav Patel",
  firstName: "Arav",
  lastName: "Patel",
  role: "Aerospace Engineer",
  roleLong: "Aerospace Engineering Student",
  school: "Toronto Metropolitan University",
  schoolShort: "TMU",
  location: "Toronto, ON, Canada",
  tagline: "Designing systems that leave the ground.",
  intro:
    "Aerospace engineering student at Toronto Metropolitan University, building spacecraft systems, propulsion, and the avionics that hold them together.",
  email: "arav.patel@torontomu.ca",
  resumeUrl: "/arav-patel-resume.pdf",
  nav: [
    { label: "About", href: "/about" },
    { label: "Experience", href: "/experience" },
    { label: "Projects", href: "/projects" },
    { label: "Resume", href: "/resume" },
  ],
  socials: [
    {
      kind: "email",
      label: "Email",
      handle: "arav.patel@torontomu.ca",
      href: "mailto:arav.patel@torontomu.ca",
    },
    {
      kind: "github",
      label: "GitHub",
      handle: "github.com/aravpatel",
      href: "https://github.com/aravpatel",
    },
    {
      kind: "linkedin",
      label: "LinkedIn",
      handle: "in/aravpatel",
      href: "https://linkedin.com/in/aravpatel",
    },
  ] as Social[],
} as const;
