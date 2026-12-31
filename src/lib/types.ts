/**
 * Content model for the portfolio.
 *
 * Every timeline item is an `Entry`. The `kind` discriminates how it reads
 * (project / internship / competition / education) but they share one shape so
 * the home timeline can interleave them and the nav tabs can filter by kind.
 *
 * Each entry carries a `display` describing what sits on its showroom
 * "turntable" - a 3D model where it fits, or a graceful fallback (procedural
 * shape / emblem / image) where it doesn't. This keeps the display method
 * consistent across every entry, per the brief.
 */

export type EntryKind = "project" | "internship" | "competition" | "education";

/** A single label → value row in the SpaceX-style spec sheet. */
export interface SpecRow {
  label: string;
  value: string;
}

export type LinkKind = "demo" | "repo" | "video" | "doc" | "site" | "paper";

export interface EntryLink {
  label: string;
  /** Omit until a real destination exists. Empty and placeholder URLs are invalid. */
  href?: string;
  kind?: LinkKind;
}

/**
 * Procedural placeholder forms the <Turntable> can render from Three.js
 * primitives - used until real .glb assets are supplied. Composite shapes
 * (satellite, turbine) are assembled in the component; primitives map 1:1.
 */
export type PlaceholderShape =
  | "satellite"
  | "turbine"
  | "capsule"
  | "icosahedron"
  | "octahedron"
  | "dodecahedron"
  | "torusknot";

/** What sits on the pedestal for a given entry. */
export type DisplayObject =
  | {
      type: "model";
      src: string;
      scale?: number;
      /** Per-model resting tilt in radians [x, y, z] (overrides the default). */
      rotation?: [number, number, number];
      /** Kinematic rig driven in the scene (see components/three/*Rig.ts). */
      animation?: "rover" | "walker";
      poster?: string;
    }
  | { type: "placeholder"; shape: PlaceholderShape; poster?: string }
  | { type: "emblem"; label: string; poster?: string }
  | {
      type: "logo";
      label: string;
      src?: string;
      /** Custom entrance and replay in place of the display's glint. */
      animation?: "spacex" | "rocketlab" | "f12";
      /** Optional solid tint for the mark (e.g. green F12, red Rocket Lab). */
      tint?: string;
      /** Optional size multiplier for the mark (1 = default). */
      scale?: number;
    }
  | { type: "image"; src: string; alt: string };

/** A self-hosted clip (public/videos) shown on the entry's detail page. */
export interface EntryClip {
  src: string;
  poster?: string;
  /** Housing label, e.g. "Motion Analysis". */
  label: string;
  title: string;
  caption?: string;
  /** CSS aspect-ratio of the source, e.g. "16 / 9". */
  aspect: string;
  /** "loop" autoplays silently like a gif; "player" is click-to-play. */
  mode: "loop" | "player";
}

export interface BaseEntry {
  /** URL slug + DOM id for timeline anchoring. */
  id: string;
  kind: EntryKind;
  /** Project name, or role title for experience/education. */
  title: string;
  /** Company / institution / competition body. */
  org?: string;
  location?: string;
  /** ISO-ish: "YYYY", "YYYY-MM", or "YYYY-MM-DD". */
  start: string;
  end?: string | "present";
  /** Executive summary / short description. */
  summary: string;
  /** Longer paragraphs shown on the detail page. */
  body?: string[];
  tags: string[];
  /** The spec sheet rows. */
  specs: SpecRow[];
  /** What the turntable displays. */
  display: DisplayObject;
  links?: EntryLink[];
  /** Optional per-entry accent override (defaults to the global accent). */
  accent?: string;
  featured?: boolean;
  /** Optional embedded video (e.g. a company hot-fire clip). */
  video?: { youtubeId: string; title: string };
  /** Optional self-hosted clips, shown as a section on the detail page. */
  clips?: EntryClip[];
  /** Optional breakdown into multiple roles (e.g. two teams at one company). */
  roles?: { title: string; summary?: string; body: string[] }[];
  /** Scannable highlights shown as a dedicated section on experience pages. */
  majorTasks?: { title: string; detail: string }[];
  /** Confirmed role that has not started yet. */
  incoming?: boolean;
}

export interface ProjectEntry extends BaseEntry {
  kind: "project";
}

export interface InternshipEntry extends BaseEntry {
  kind: "internship";
}

export interface CompetitionEntry extends BaseEntry {
  kind: "competition";
  placement?: string;
}

export interface EducationEntry extends BaseEntry {
  kind: "education";
}

export type Entry =
  | ProjectEntry
  | InternshipEntry
  | CompetitionEntry
  | EducationEntry;

export const KIND_LABEL: Record<EntryKind, string> = {
  project: "Project",
  internship: "Internship",
  competition: "Competition",
  education: "Education",
};
