import type { Entry, EntryLink } from "@/lib/types";

export type LiveEntryLink = EntryLink & { href: string };

export function isLiveEntryLink(link: EntryLink): link is LiveEntryLink {
  if (typeof link.href !== "string") return false;
  const href = link.href.trim();
  return href.length > 0 && href !== "#" && !/^javascript:/i.test(href);
}

/**
 * Build-time guard: omitted links are allowed, placeholders are not. Importing
 * the content module during static generation makes a bad destination fail the
 * build instead of shipping a dead control.
 */
export function assertEntryLinkIntegrity(entries: Entry[]) {
  for (const entry of entries) {
    for (const link of entry.links ?? []) {
      if (link.href !== undefined && !isLiveEntryLink(link)) {
        throw new Error(
          `Invalid link for ${entry.id} (${link.label}). Omit href until a real URL exists.`,
        );
      }
    }
  }
}
