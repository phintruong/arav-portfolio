import {
  ArrowUpRight,
  ExternalLink,
  FileText,
  Globe,
  Play,
  type LucideIcon,
} from "lucide-react";
import type { EntryLink, LinkKind } from "@/lib/types";
import { isLiveEntryLink } from "@/lib/entryLinks";
import { GithubIcon } from "@/components/ui/icons";

const ICON: Record<LinkKind, LucideIcon> = {
  demo: ExternalLink,
  repo: ExternalLink,
  video: Play,
  doc: FileText,
  site: Globe,
  paper: FileText,
};

function LinkIcon({ link, size = 15 }: { link: EntryLink; size?: number }) {
  if (link.kind === "repo") {
    return <GithubIcon className="h-[15px] w-[15px]" />;
  }
  const Component = ICON[link.kind ?? "site"] ?? ExternalLink;
  return <Component size={size} aria-hidden="true" />;
}

export function EntryLinkChip({ link }: { link: EntryLink }) {
  if (!isLiveEntryLink(link)) return null;

  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${link.label}, opens in a new tab`}
      className="control-target control-surface meta-label inline-flex items-center gap-2 rounded border border-line px-3 text-muted transition-colors hover:border-accent/50 hover:text-accent"
    >
      <LinkIcon link={link} />
      {link.label}
      <ArrowUpRight size={13} className="text-accent" aria-hidden="true" />
    </a>
  );
}

export function EntryMediaLink({ link, accent }: { link: EntryLink; accent: string }) {
  if (!isLiveEntryLink(link)) return null;

  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${link.label}, opens in a new tab`}
      className="control-target control-surface group flex items-center justify-between gap-4 rounded-lg border border-line bg-surface/40 px-4 py-3 transition-colors hover:border-accent/50 hover:bg-surface/70"
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded border border-line text-muted transition-colors group-hover:text-accent"
          style={{ borderColor: `${accent}33` }}
        >
          <LinkIcon link={link} size={17} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-fg">{link.label}</span>
          <span className="meta-label block text-faint">{link.kind ?? "link"}</span>
        </span>
      </span>
      <ArrowUpRight size={17} className="shrink-0 text-accent" aria-hidden="true" />
    </a>
  );
}
