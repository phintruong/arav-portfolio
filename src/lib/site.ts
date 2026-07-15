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

export interface Certification {
  name: string;
  issuer: string;
  /** Display date, e.g. "Jul 2025". */
  date: string;
  /** Public verification / credential URL, when one exists. */
  href?: string;
  /** Path to the certificate file itself (PDF/image) to view directly. */
  file?: string;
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
    "Aerospace engineering student heading to SpaceX in 2026 to build Starship, fresh off a propulsion manufacturing internship at Rocket Lab.",
  bio: [
    "I'm an Aerospace Engineering student, joining SpaceX in August 2026 to work on Starship - straight off a propulsion manufacturing internship at Rocket Lab on the Archimedes engine.",
    "I work across the whole stack: design, analysis, manufacturing, and investigation. I like turning analysis into hardware that actually flies.",
    "US citizen and ITAR-eligible. Always chasing the next hard problem in propulsion and flight hardware.",
  ],
  skills: [
    {
      group: "Tools",
      desc: "CAD, PLM, and simulation suites for modelling hardware and validating it under load before anything is cut.",
      items: ["NX", "Teamcenter",  "SolidWorks", "CATIA", "Onshape", "CREO", "ANSYS FEA", "ANSYS CFD", "OpenRocket", "XFLR5"],
    },
    {
      group: "Programming",
      desc: "Languages and environments for analysis, controls, and automating engineering workflows.",
      items: ["MATLAB", "Maple", "C / C++", "Java", "Python", "HTML", "CSS", "Java Script", "GitHub"],
    },
    {
      group: "Technologies",
      desc: "Flight-hardware domains I've designed and built in, from rocket propulsion to autonomous UAVs.",
      items: ["Rocket Engine Thrust Chamber", "UAV", "Propellers", "Solid Propellant", "Microcontrollers", "Sensors"],
    },
    {
      group: "Manufacturing",
      desc: "Shop-floor processes for producing, joining, and measuring real flight hardware to spec.",
      items: ["GD&T", "DFMA", "Tool Design", "CNC", "Water Jet", "3D Printing", "Laser Welding", "Soldering"],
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
  // Newest first. Add new certs here; `href` renders a Verify link, `file`
  // renders a View link to the certificate itself.
  certifications: [
    {
      name: "Supervised Machine Learning: Regression and Classification",
      issuer: "DeepLearning.AI · Stanford Online",
      date: "Jul 2025",
      href: "https://coursera.org/verify/HXD41KI3029Y",
      file: "/certs/supervised-ml-stanford.pdf",
    },
    {
      // The source certificate image carries a date of birth and signature, so
      // View opens the official ISED ROC-A page until a redacted copy exists.
      name: "Restricted Operator Certificate (Aeronautical)",
      issuer: "Innovation, Science and Economic Development Canada",
      date: "May 2023",
      file:
        "https://ised-isde.canada.ca/site/spectrum-management-telecommunications/en/licences-and-certificates/radio-authorizations/radio-operator-certification/restricted-operator-certificate-aeronautical-roc",
    },
    {
      name: "AWS Cloud Practitioner Essentials",
      issuer: "Amazon Web Services",
      date: "Dec 2022",
      file: "/certs/aws-cloud-practitioner-essentials.png",
    },
  ] as Certification[],
} as const;
