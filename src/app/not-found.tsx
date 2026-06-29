import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[82vh] flex-col items-center justify-center px-6 text-center">
      <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
        Signal Lost
      </p>
      <h1 className="mt-6 font-display text-7xl font-bold uppercase tracking-tight sm:text-9xl">
        404
      </h1>
      <p className="mt-4 max-w-sm text-muted">
        This trajectory doesn&apos;t exist. The page may have de-orbited.
      </p>
      <Link
        href="/"
        className="group mt-10 inline-flex items-center gap-2 rounded border border-accent/50 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent-soft"
      >
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
        Return to base
      </Link>
    </section>
  );
}
