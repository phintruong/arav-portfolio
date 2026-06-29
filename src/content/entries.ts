import type { Entry } from "@/lib/types";

/**
 * ─────────────────────────────────────────────────────────────────────────
 *  PLACEHOLDER CONTENT — swap with Arav's real projects/experience/education.
 *  Dates are "YYYY-MM". `display` uses procedural placeholder shapes for now;
 *  drop a real model in /public/models and switch to { type: "model", src }.
 * ─────────────────────────────────────────────────────────────────────────
 */
export const entries: Entry[] = [
  {
    id: "cubesat-adcs",
    kind: "project",
    title: "CubeSat Attitude Control",
    org: "TMU Orbital",
    location: "Toronto, ON",
    start: "2025-01",
    end: "present",
    summary:
      "Designed and bench-tested a 3-axis reaction-wheel ADCS for a 1U CubeSat, holding pointing error under 0.5° in hardware-in-the-loop sim.",
    body: [
      "Led the attitude determination & control subsystem for a student-built 1U CubeSat targeting a low-Earth-orbit tech demo.",
      "Built a reaction-wheel + magnetorquer control stack, modelled the plant in MATLAB/Simulink, then validated on a 3-axis air-bearing testbed with hardware-in-the-loop.",
      "Wrote the flight estimator (MEKF) fusing sun-sensor, magnetometer and gyro data, and ran Monte-Carlo detumble campaigns to size the wheels.",
    ],
    tags: ["GNC", "MATLAB/Simulink", "Embedded C", "Kalman Filter", "STK"],
    specs: [
      { label: "Role", value: "ADCS Lead" },
      { label: "Pointing Error", value: "< 0.5°" },
      { label: "Actuators", value: "3× Reaction Wheel" },
      { label: "Mass Budget", value: "1.3 kg" },
      { label: "Status", value: "Flight-ready" },
    ],
    display: { type: "placeholder", shape: "satellite" },
    links: [
      { label: "Technical Report", href: "#", kind: "doc" },
      { label: "Flight Software", href: "#", kind: "repo" },
      { label: "Test Footage", href: "#", kind: "video" },
    ],
    featured: true,
  },
  {
    id: "liquid-engine",
    kind: "project",
    title: "Liquid Bipropellant Engine",
    org: "TMU Rocketry",
    location: "Toronto, ON",
    start: "2024-05",
    end: "2025-02",
    summary:
      "Designed a 1.5 kN regeneratively-cooled LOX/ethanol engine — injector, chamber and cooling jacket — and hot-fired the injector test article.",
    body: [
      "Owned the thrust chamber assembly for the team's first liquid-propellant engine: a pintle-injector, regen-cooled design sized for 1.5 kN.",
      "Ran the combustion & cooling analysis (CEA + custom 1-D regen model), then detailed the part for CNC and additive manufacture.",
      "Built the cold-flow and injector hot-fire test stand and led the test campaign, instrumenting chamber pressure and wall temperatures.",
    ],
    tags: ["Propulsion", "Thermal/Fluids", "CAD", "CFD", "Test"],
    specs: [
      { label: "Thrust", value: "1.5 kN" },
      { label: "Propellants", value: "LOX / Ethanol" },
      { label: "Cooling", value: "Regenerative" },
      { label: "Chamber Pressure", value: "20 bar" },
      { label: "Role", value: "Chamber Lead" },
    ],
    // Rocket projects aren't always best as a spinnable model — same pedestal,
    // fallback visual. Swap to { type: "model", src } if a render exists.
    display: { type: "placeholder", shape: "capsule" },
    links: [
      { label: "Design Review", href: "#", kind: "doc" },
      { label: "Hot-Fire Video", href: "#", kind: "video" },
    ],
    featured: true,
  },
  {
    id: "rover-suspension",
    kind: "project",
    title: "Mars Rover Rocker-Bogie",
    org: "Space Concordia (Collab)",
    location: "Toronto, ON",
    start: "2024-01",
    end: "2024-08",
    summary:
      "Engineered a rocker-bogie suspension that keeps all six wheels loaded over 30 cm obstacles, validated against URC field-trial terrain.",
    tags: ["Mechanisms", "FEA", "SolidWorks", "Manufacturing"],
    specs: [
      { label: "DOF", value: "Passive 6-Wheel" },
      { label: "Obstacle", value: "30 cm" },
      { label: "Mass", value: "8.4 kg" },
      { label: "Safety Factor", value: "2.1" },
    ],
    display: { type: "placeholder", shape: "turbine" },
    links: [{ label: "CAD Walkthrough", href: "#", kind: "video" }],
  },
  {
    id: "bombardier-aero",
    kind: "internship",
    title: "Aerodynamics Intern",
    org: "Bombardier Aviation",
    location: "Montréal, QC",
    start: "2025-05",
    end: "2025-08",
    summary:
      "Supported high-speed wing design — ran RANS CFD sweeps and reduced a drag-prediction workflow from days to hours via automation.",
    body: [
      "Joined the aerodynamics group supporting business-jet wing development.",
      "Automated a meshing → solve → post pipeline that cut a standard drag-polar study from ~2 days to a few hours, and ran parametric CFD sweeps to inform winglet geometry.",
    ],
    tags: ["CFD", "Python", "Ansys Fluent", "Aerodynamics"],
    specs: [
      { label: "Team", value: "Aerodynamics" },
      { label: "Duration", value: "4 months" },
      { label: "Focus", value: "Transonic Wing" },
      { label: "Win", value: "10× faster studies" },
    ],
    display: { type: "emblem", label: "BA" },
    links: [{ label: "Reference", href: "#", kind: "doc" }],
  },
  {
    id: "mda-propulsion",
    kind: "internship",
    title: "Propulsion Co-op",
    org: "MDA Space",
    location: "Brampton, ON",
    start: "2024-05",
    end: "2024-12",
    summary:
      "Built test automation for satellite thruster qualification and analyzed firing data across 200+ acceptance test cycles.",
    tags: ["Propulsion", "Test Automation", "LabVIEW", "Data"],
    specs: [
      { label: "Team", value: "Propulsion Test" },
      { label: "Duration", value: "8 months" },
      { label: "Test Cycles", value: "200+" },
      { label: "Focus", value: "Thruster Qual" },
    ],
    display: { type: "emblem", label: "MDA" },
  },
  {
    id: "cansat-2024",
    kind: "competition",
    title: "CanSat Competition",
    org: "AAS / CanSat",
    location: "Virginia, USA",
    start: "2024-06",
    end: "2024-06",
    placement: "3rd / 80",
    summary:
      "Designed a soda-can-sized probe with autonomous aero-braking + payload deployment; placed 3rd of 80 international teams.",
    tags: ["Avionics", "Recovery", "Systems", "PCB"],
    specs: [
      { label: "Placement", value: "3rd / 80" },
      { label: "Payload", value: "Auto Gliding Probe" },
      { label: "Descent", value: "Controlled" },
      { label: "Role", value: "Avionics" },
    ],
    display: { type: "placeholder", shape: "octahedron" },
    links: [{ label: "Flight Report", href: "#", kind: "doc" }],
  },
  {
    id: "dbf-2023",
    kind: "competition",
    title: "AIAA Design / Build / Fly",
    org: "AIAA",
    location: "Tucson, USA",
    start: "2023-09",
    end: "2024-04",
    placement: "Top 15%",
    summary:
      "Built a remote-piloted aircraft to a payload + sortie mission spec; led structures for a 9% weight cut without losing margin.",
    tags: ["Aircraft Design", "Composites", "Structures"],
    specs: [
      { label: "Result", value: "Top 15%" },
      { label: "Wingspan", value: "1.5 m" },
      { label: "Empty Mass", value: "1.8 kg" },
      { label: "Role", value: "Structures Lead" },
    ],
    display: { type: "placeholder", shape: "capsule" },
  },
  {
    id: "tmu-aerospace",
    kind: "education",
    title: "BEng, Aerospace Engineering",
    org: "Toronto Metropolitan University",
    location: "Toronto, ON",
    start: "2023-09",
    end: "present",
    summary:
      "Aerospace Engineering with a focus on spacecraft systems & propulsion. Dean's List. Active in rocketry and orbital design teams.",
    tags: ["Spacecraft Systems", "Propulsion", "Controls", "Dean's List"],
    specs: [
      { label: "Degree", value: "BEng Aerospace" },
      { label: "Expected", value: "2027" },
      { label: "Standing", value: "Dean's List" },
      { label: "Focus", value: "Space Systems" },
    ],
    display: { type: "emblem", label: "TMU" },
    links: [{ label: "Transcript", href: "#", kind: "doc" }],
  },
];
