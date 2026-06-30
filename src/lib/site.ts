/**
 * Profile + site config. Single source of truth for identity, nav, and
 * contact. PLACEHOLDER values (email / socials / resume) - Arav to replace.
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
  location: "Parsippany, NJ, USA",
  tagline: "Designing systems that leave the ground.",
  intro:
    "Aerospace engineering student at Toronto Metropolitan University - heading to SpaceX in 2026 to build Starship, fresh off a propulsion manufacturing internship at Rocket Lab.",
  bio: [
    "I'm an aerospace engineering student at Toronto Metropolitan University (Dean's List), joining SpaceX in 2026 to build Starship - straight off a propulsion manufacturing internship at Rocket Lab on the Archimedes engine.",
    "I work across the whole stack: design and CAD (NX, SolidWorks, CATIA), analysis in ANSYS FEA/CFD, and hands-on manufacturing - CNC, metal 3D printing, GD&T, and shop-floor builds. I like turning analysis into hardware that actually flies.",
    "US citizen and ITAR-eligible. Always chasing the next hard problem in propulsion and flight hardware.",
  ],
  skills: [
    {
      group: "Tools",
      items: ["NX", "SolidWorks", "CATIA", "Onshape", "CREO", "ANSYS FEA/CFD"],
    },
    {
      group: "Programming",
      items: ["MATLAB", "Maple", "C / C++", "Java", "Python", "Git"],
    },
    {
      group: "Design",
      items: ["GD&T", "DFM/DFA", "XFLR5", "Electromechanical"],
    },
    {
      group: "Manufacturing",
      items: ["CNC", "Metal 3D Printing", "CMM", "Soldering", "Microcontrollers"],
    },
  ],
  email: "arav.patel344@gmail.com",
  resumeUrl: "/arav-patel-resume.pdf",
  nav: [
    { label: "About", href: "/about" },
    { label: "Experience", href: "/experience" },
    { label: "Projects", href: "/projects" },
    { label: "Resume", href: "/arav-patel-resume.pdf", external: true },
  ],
  socials: [
    {
      kind: "email",
      label: "Email",
      handle: "arav.patel344@gmail.com",
      href: "mailto:arav.patel344@gmail.com",
    },
    {
      kind: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/-arav-patel",
      href: "https://www.linkedin.com/in/-arav-patel/",
    },
  ] as Social[],
} as const;
