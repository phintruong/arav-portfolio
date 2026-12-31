import { entries } from "@/content/entries";
import type {
  Entry,
  EntryKind,
  ProjectEntry,
} from "@/lib/types";

/** Turn "YYYY", "YYYY-MM", "YYYY-MM-DD" or "present" into a sortable number. */
function toTime(d?: string): number {
  if (!d) return 0;
  if (d === "present") return Number.MAX_SAFE_INTEGER;
  const [y, m = 1, day = 1] = d.split("-").map(Number);
  return new Date(y, m - 1, day).getTime();
}

/** All entries, most recently active first: ongoing work ("present") leads,
 *  then by when the work ended, with the start date breaking ties. */
export function getAllEntries(): Entry[] {
  return [...entries].sort((a, b) => {
    const byEnd = toTime(b.end ?? b.start) - toTime(a.end ?? a.start);
    if (byEnd !== 0) return byEnd;
    return toTime(b.start) - toTime(a.start);
  });
}

/** Home timeline: everything except education (which lives on About). */
export function getTimelineEntries(): Entry[] {
  return getAllEntries().filter((e) => e.kind !== "education");
}

export function getEntry(id: string): Entry | undefined {
  return entries.find((e) => e.id === id);
}

export function getByKind(...kinds: EntryKind[]): Entry[] {
  const set = new Set(kinds);
  return getAllEntries().filter((e) => set.has(e.kind));
}

export function getProjects(): ProjectEntry[] {
  return getAllEntries().filter(
    (e): e is ProjectEntry => e.kind === "project",
  );
}

/** Experience tab = internships + competitions (professional + competitive). */
export function getExperience(): Entry[] {
  return getByKind("internship", "competition");
}

export function getProjectSlugs(): string[] {
  return entries.filter((e) => e.kind === "project").map((e) => e.id);
}

export function getExperienceSlugs(): string[] {
  return getExperience().map((e) => e.id);
}

/** Total completed experience in whole months (internships + competitions). */
export function experienceMonths(): number {
  return getExperience().reduce((sum, e) => {
    if (!e.end || e.end === "present") return sum; // skip incoming / ongoing
    const [sy, sm = 1] = e.start.split("-").map(Number);
    const [ey, em = 1] = e.end.split("-").map(Number);
    return sum + Math.max(0, (ey * 12 + em) - (sy * 12 + sm) + 1);
  }, 0);
}

/**
 * Whole-month count rendered as "Y Years, M Months" (each part singular/plural),
 * so the stat rolls over on its own as experience accrues: 8 -> "0 Years,
 * 8 Months"; 13 -> "1 Year, 1 Month". Total experience by default.
 */
export function formatDuration(months = experienceMonths()): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return `${unit(y, "Year")}, ${unit(m, "Month")}`;
}

/* ── formatting ─────────────────────────────────────────────── */

export function year(d?: string): string {
  if (!d) return "";
  if (d === "present") return "Now";
  return d.slice(0, 4);
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function monthYear(d?: string): string {
  if (!d) return "";
  if (d === "present") return "Present";
  const [y, m] = d.split("-").map(Number);
  return m ? `${MONTHS[m - 1]} ${y}` : `${y}`;
}

/** "May 2024 - Present" style range; collapses single-month ranges. */
export function formatRange(start: string, end?: string | "present"): string {
  const s = monthYear(start);
  if (!end) return s;
  const e = monthYear(end);
  return s === e ? s : `${s} - ${e}`;
}

/** Short label for the timeline rail node. */
export function railLabel(e: Entry): string {
  if (e.kind === "project") return oneWordProjectName(e.title);
  if (e.kind === "internship" || e.kind === "competition") return e.org ?? e.title;
  return e.end === "present" ? "Ongoing" : year(e.end ?? e.start);
}

/** Fade-in detail for the timeline rail node. */
export function railDetail(e: Entry): string {
  if ((e.kind === "internship" || e.kind === "competition") && e.org) {
    return stripOrgFromTitle(e.title, e.org);
  }

  return e.title;
}

function oneWordProjectName(title: string): string {
  const words = title.match(/[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*/g);
  return words?.at(-1) ?? title;
}

function stripOrgFromTitle(title: string, org: string): string {
  const escapedOrg = escapeRegExp(org);
  const withoutLeadingOrg = title.replace(
    new RegExp(`^${escapedOrg}\\s*[-:|/]\\s*`, "i"),
    "",
  );
  const withoutTrailingOrg = withoutLeadingOrg.replace(
    new RegExp(`\\s*[-:|/]\\s*${escapedOrg}$`, "i"),
    "",
  );

  return withoutTrailingOrg.trim() || title;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
