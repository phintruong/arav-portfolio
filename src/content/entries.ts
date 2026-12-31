import type { Entry } from "@/lib/types";
import { assertEntryLinkIntegrity } from "@/lib/entryLinks";

/**
 * Arav Patel - real content sourced from his résumé.
 * Company logos live in /public/logos. White or transparent source artwork is
 * theme-filtered; raster marks retain their authored color treatment.
 * Project media links (repo / launch video) are "#" placeholders.
 */
export const entries: Entry[] = [
  {
    id: "spacex-starship",
    kind: "internship",
    title: "Starship Build Engineering Intern",
    org: "SpaceX",
    location: "Starbase, TX",
    start: "2026-08",
    end: "2026-12",
    summary:
      "Starship Subassembly Build Engineering intern at Starbase, Texas, since August 2026.",
    body: [
      "Working on the Starship Subassembly Build Engineering team in Starbase, Texas. Joined SpaceX in August 2026.",
    ],
    tags: ["Build Engineering", "Starship"],
    specs: [
      { label: "Team", value: "Starship Subassembly" },
      { label: "Location", value: "Starbase, TX" },
      { label: "Dates", value: "August 2026 - Present" },
      { label: "Status", value: "Current" },
    ],
    // White tint drives the kind badge to white (matching the white SpaceX
    // wordmark); the raster logo itself renders via screen-blend, unaffected.
    display: {
      type: "logo",
      label: "SpaceX",
      src: "/logos/spacex.png",
      animation: "spacex",
      scale: 1.18,
      tint: "#ffffff",
    },
  },
  {
    id: "rocket-lab-archimedes",
    kind: "internship",
    title: "Propulsion Manufacturing Engineering Intern",
    org: "Rocket Lab",
    location: "Long Beach, CA",
    start: "2026-03",
    end: "2026-05",
    summary:
      "Archimedes thrust chamber and tool design work spanning process selection, fixture design, manufacturing support, and FEA validation.",
    body: [
      "Worked across the Combustion Devices and Tool Design teams on the Archimedes: selecting manufacturing processes and materials, designing prototypes, CMM and Romer arm verifying tolerances, and validating DED/PBF metal-printed and CNC'd components.",
      "Reworked and developed new manufacturing, assembly, and weld-setup processes for an Inconel/copper-alloy thrust chamber assembly and validated load-bearing tooling in ANSYS FEA and hand-calcs under thermal, and mechanical loads.",
      "Designed, machined, and 3D-printed production fixtures in NX/Teamcenter that resolved recurring precision issues and were adopted as standard hardware, and delivered a complex CG-locator assembly with GD&T drawings for a NASA CSP satellite in three business days.",
    ],
    tags: ["Propulsion", "NX", "ANSYS FEA", "DED/PBF", "CNC", "GD&T"],
    specs: [
      { label: "Teams", value: "Archimedes TCA · Tool Design" },
      { label: "Focus", value: "Nozzle - Fuel Manifold Assembly" },
      { label: "Major Projects", value: "11" },
    ],
    accent: "#8b7bff",
    display: {
      type: "logo",
      label: "Rocket Lab",
      src: "/logos/rocketlab.svg",
      animation: "rocketlab",
      tint: "#ff4d4d",
    },
    video: {
      youtubeId: "HQVpxRZIBqA",
      title: "Neutron | Archimedes Full Mission Duration Hot Fire",
    },
    roles: [
      {
        title: "Thrust Chamber Assembly",
        summary: "Combustion Devices - Archimedes CH4/LOx engine",
        body: [
          "Selected manufacturing processes and materials, designed prototypes, CMM-verified tolerances, and validated DED/PBF metal-printed and CNC'd components for the Archimedes CH4-LOx rocket engine.",
          "Reworked outdated and developed new manufacturing, assembly, and weld-setup processes for an Inconel/copper-alloy thrust chamber assembly - improving clarity, accuracy, and manufacturability, and cutting lead time by ~67%.",
          "Analyzed components in ANSYS FEA and hand-calcs, validating performance under thermal, pressure, and mechanical stresses and iterating designs to improve load-bearing tooling.",
        ],
      },
      {
        title: "Tool Design",
        summary: "Production & satellite fixtures - NX / Teamcenter",
        body: [
          "Designed, machined, and 3D-printed prototype and production engine and satellite fixtures in NX/Teamcenter, resolving recurring precision issues; multiple fixtures were adopted as standard hardware.",
          "Executed urgent design-to-install support for thermally warped hardware: part design and revisions, CAD updates, drafting, machining, and shop-floor implementation under tight timelines.",
          "Delivered a complex satellite CG-locator assembly with advanced GD&T drawings for a NASA CSP satellite in three business days, releasing to manufacturing on an accelerated schedule.",
        ],
      },
    ],
    majorTasks: [
      {
        title: "Thrust chamber process redesign",
        detail:
          "Reworked manufacturing, assembly, and weld-setup processes for an Inconel and copper-alloy thrust chamber assembly, cutting lead time by approximately 67%.",
      },
      {
        title: "Engine and satellite fixtures",
        detail:
          "Designed, machined, and 3D-printed production fixtures in NX and Teamcenter that resolved recurring precision issues and became standard hardware.",
      },
      {
        title: "Warped-hardware recovery",
        detail:
          "Delivered urgent design-to-install support spanning CAD revisions, drawings, machining, and shop-floor implementation for thermally warped hardware.",
      },
      {
        title: "NASA CSP CG locator",
        detail:
          "Released a complex satellite center-of-gravity locator assembly with advanced GD&T drawings to manufacturing in three business days.",
      },
    ],
  },
  {
    id: "lidar-drone",
    kind: "project",
    title: "Autonomous LiDAR Drone",
    org: "2-Person Build",
    start: "2025-01",
    end: "present",
    summary:
      "Co-developing a full-cycle autonomous LiDAR drone - leading the design and manufacturing of 10+ structural components and the onboard sensing & navigation stack.",
    body: [
      "Leading design and manufacturing of an autonomous drone: 10+ structural components (frame, propulsion mounts, sensor housing, rotors) modeled in SolidWorks at a 1.5 kg theoretical mass including battery, sensors, and flight computers.",
      "Integrated IMU, ultrasonic, and LiDAR sensing on an onboard Raspberry Pi 4 (Python) for autonomous navigation with active thermal management - detecting and reacting to obstacles from 2–20 m at 10 Hz.",
      "Ran hand-calcs and ANSYS FEA/CFD to optimize stiffness, deflection, stress, fatigue, vibration, natural frequency, dynamic loading, and convection cooling against PA66 GF30 properties, applying DFM/DFA with iterative 3D printing.",
      "Used BEMT and aerodynamic analysis with physical testing to design and tune propeller performance.",
    ],
    tags: ["SolidWorks", "ANSYS FEA/CFD", "BEMT", "Python", "LiDAR", "DFM/DFA"],
    specs: [
      { label: "Role", value: "Design & Mfg Lead" },
      { label: "Mass", value: "1.5 kg" },
      { label: "Sensing", value: "IMU · Ultrasonic · LiDAR" },
      { label: "Compute", value: "Raspberry Pi 4 · Python" },
      { label: "Obstacle Range", value: "2–20 m @ 10 Hz" },
      { label: "Status", value: "Ongoing" },
    ],
    accent: "#34d6be",
    // Dimetric-style CAD view: 2:1-ish pitch with a clean 45deg yaw and no roll.
    // Yaw is flipped 180deg so the drone initially faces the viewer.
    // Positive pitch puts the opposite diagonal corner in the lower position.
    display: {
      type: "model",
      src: "/models/drone.glb",
      // The four-rotor diagonal is much wider than the central chassis. Keep
      // every propeller inside the hologram at both card and detail-page sizes.
      scale: 1.06,
      rotation: [0.464, 3.927, 0],
    },
    links: [
      {
        label: "Drone Files",
        href: "https://github.com/phintruong/SkySense",
        kind: "repo",
      },
    ],
    featured: true,
  },
  {
    id: "solid-rocket",
    kind: "project",
    title: "Solid Propellant Rocket",
    org: "5-Person Team",
    start: "2024-09",
    end: "2025-05",
    summary:
      "Led a 5-person team through the full lifecycle - design, manufacturing, launch, and recovery - of a high-powered rocket to 210 m apogee with full recovery and no damage.",
    body: [
      "Led a 5-person team through the complete lifecycle - design, manufacturing, launch, and recovery - of a 76.4 cm, 758 g high-powered rocket built around thrust-to-weight, stability margins, and a reliable recovery system.",
      "Hit 210 m apogee with full recovery and no damage, achieving <6 m/s recovery velocity on a 93G80-14A-5 motor with a 76.2 cm parachute.",
      "Optimized system-level performance in OpenRocket using component drag coefficients and flow data from ANSYS CFD, then modeled and fabricated parts via 3D printing and laser cutting to balance mass, stiffness, and manufacturability.",
    ],
    tags: ["SolidWorks", "OpenRocket", "ANSYS CFD", "Stability", "Recovery"],
    specs: [
      { label: "Apogee", value: "210 m" },
      { label: "Length / Mass", value: "76.4 cm" },
      { label: "Mass", value: "758 g" },
      { label: "Motor", value: "93G80-14A-5" },
      { label: "Recovery", value: "<6 m/s · 76.2 cm chute" },
    ],
    accent: "#ff9152",
    // Lean the rocket ~45deg off vertical so it reads dynamic, not standing.
    display: {
      type: "model",
      src: "/models/rocket.glb",
      rotation: [0.12, 0.4, -0.79],
    },
    links: [
      {
        label: "Launch Video",
        href: "https://youtube.com/shorts/y9UCl1tD5Mc?feature=share",
        kind: "video",
      },
    ],
    featured: true,
  },
  {
    id: "perseverance-rover",
    kind: "project",
    title: "Perseverance Mars Rover",
    org: "Individual Project",
    start: "2023-07",
    end: "2023-08",
    summary:
      "A detailed 113-part CAD assembly of NASA's Perseverance Mars Rover, modeled in Onshape with realistic articulation and subsystem interfaces and recognized as a top UofT Global Engineering Challenge project.",
    body: [
      "Designed a detailed 113-part CAD assembly of the NASA Perseverance Mars Rover in Onshape, including the chassis, suspension, wheel assemblies, differential, and sensor mast.",
      "Built multi-level assemblies using mates and constraints to model realistic motion, articulation, and subsystem interfaces across the rover.",
      "Applied mechanical design principles (component clearances, tolerance awareness, and assembly order) to ensure functional integration and manufacturability, and maintained design intent across iterative updates to preserve assembly stability and kinematic behavior.",
      "Recognized as one of the top projects in the University of Toronto Global Engineering Challenge program. This work established the foundation for subsequent advanced CAD in NX Siemens, SOLIDWORKS, and CATIA.",
    ],
    tags: ["Onshape", "CAD Assemblies", "Kinematics", "Tolerancing", "DFM"],
    specs: [
      { label: "Role", value: "Individual Project" },
      { label: "Assembly", value: "113 parts" },
      { label: "Tool", value: "Onshape" },
      { label: "Modeled", value: "Chassis · Suspension · Mast" },
      { label: "Focus", value: "Articulation & Kinematics" },
      { label: "Recognition", value: "UofT GEC Top Project" },
    ],
    accent: "#c2a6ff",
    // The export is Z-up. Correct it inside the separate Y-axis turntable rig.
    display: {
      type: "model",
      src: "/models/rover.glb",
      rotation: [-Math.PI / 2, 0, -0.55],
      scale: 1.1,
      animation: "rover",
    },
    links: [
      {
        label: "CAD Model",
        href: "https://cad.onshape.com/documents/b7ea0ea236558e23d59ced0b/w/d74222c1807925aab786449c/e/a128d8a01c41b1a997a87816",
        kind: "site",
      },
    ],
    featured: true,
  },
  {
    id: "walking-robot",
    kind: "project",
    title: "Walking Robot",
    start: "2026-08",
    summary:
      "A motorized walking robot built on a 6-bar Klann linkage: one drive shaft turns four legs, with 3D printed links on PTFE joints and a MATLAB script for the motion analysis.",
    body: [
      "A motorized walker built around the 6-bar Klann linkage, a planar mechanism that converts the rotation of a single crank into a stepping foot path: a flat stride along the ground, then a lifted return. One drive shaft runs all four legs, with the two sides cranked half a turn apart so the robot always has feet planted.",
      "The motion analysis was scripted in MATLAB, solving the linkage through full crank cycles to trace each joint and the foot path before anything was built.",
      "The links and frame were 3D printed and run on PTFE joints. The hologram above is the CAD assembly itself, and its legs are driven the same way as the real robot: only the main shaft turns, and every link follows from the linkage geometry.",
    ],
    tags: ["Klann Linkage", "Mechanism Design", "MATLAB", "3D Printing", "Robotics"],
    specs: [
      { label: "Mechanism", value: "6-bar Klann linkage" },
      { label: "Legs", value: "4 · single drive shaft" },
      { label: "Drive", value: "Motorized" },
      { label: "Joints", value: "PTFE" },
      { label: "Fabrication", value: "3D printed" },
      { label: "Analysis", value: "MATLAB motion script" },
    ],
    accent: "#f2c66d",
    display: {
      type: "model",
      src: "/models/walking-robot.glb",
      scale: 1.15,
      animation: "walker",
    },
    clips: [
      {
        src: "/videos/walking-robot-klann-loop.mp4",
        poster: "/videos/walking-robot-klann-loop.jpg",
        label: "Motion Analysis",
        title: "MATLAB motion analysis of the Klann linkage through one crank cycle",
        caption:
          "MATLAB motion analysis: one full crank revolution, tracing the foot path and each joint.",
        aspect: "600 / 524",
        mode: "loop",
      },
      {
        src: "/videos/walking-robot-walk.mp4",
        poster: "/videos/walking-robot-walk.jpg",
        label: "Walk Test",
        title: "Walking robot test run",
        caption: "The finished robot walking under its own power.",
        aspect: "16 / 9",
        mode: "player",
      },
    ],
    featured: true,
  },
  {
    id: "f12-coop",
    kind: "internship",
    title: "Engineering Co-op",
    org: "F12.net",
    location: "Canada",
    start: "2022-09",
    end: "2023-01",
    summary:
      "Computer Tech team - applied CAPA/RCCA to contain hardware and software failures and restored systems flagged as non-repairable with cost-conscious fixes.",
    body: [
      "On the Computer Tech team, applied CAPA and RCCA methods to contain and resolve hardware and software system failures, and configured integrated systems to meet performance and reliability requirements.",
      "Restored systems initially flagged as non-repairable with cost-conscious technical solutions, and translated system behavior and constraints into actionable solutions for non-technical stakeholders.",
    ],
    majorTasks: [
      {
        title: "Failure containment and root cause",
        detail:
          "Applied CAPA and RCCA methods to contain and resolve hardware and software failures.",
      },
      {
        title: "System recovery",
        detail:
          "Restored systems previously classified as non-repairable with cost-conscious technical fixes.",
      },
      {
        title: "Reliability configuration",
        detail:
          "Configured and optimized integrated systems to meet performance and reliability requirements.",
      },
      {
        title: "Technical translation",
        detail:
          "Converted system behavior and constraints into actionable guidance for non-technical stakeholders.",
      },
    ],
    tags: ["CAPA", "RCCA", "Systems", "Troubleshooting"],
    specs: [
      { label: "Team", value: "Computer Tech" },
      { label: "Focus", value: "Hardware Reliability" },
      { label: "Major Projects", value: "4" },
    ],
    display: {
      type: "logo",
      label: "F12.net",
      src: "/logos/f12.svg",
      animation: "f12",
      tint: "#57e08b",
    },
  },
  {
    id: "tmu-aerospace",
    kind: "education",
    title: "BEng, Aerospace Engineering",
    org: "Toronto Metropolitan University",
    start: "2023-09",
    end: "present",
    summary:
      "Aerospace Engineering on the Dean's List (3.5 GPA) - coursework spanning fluids, thermodynamics, dynamics, materials, and controls. Expected June 2028.",
    tags: [
      "Fluid Mechanics",
      "Thermodynamics",
      "Dynamics",
      "Materials Science",
      "Dean's List",
    ],
    specs: [
      { label: "Degree", value: "BEng Aerospace" },
      { label: "Expected", value: "June 2028" },
      { label: "GPA", value: "3.5 / 4.0" },
      { label: "Standing", value: "Dean's List" },
    ],
    display: { type: "emblem", label: "TMU" },
  },
];

assertEntryLinkIntegrity(entries);
