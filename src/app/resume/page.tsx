import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { site } from "@/lib/site";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Résumé - Arav Patel",
  description: "Résumé of Arav Patel, aerospace engineering @ Toronto Metropolitan University.",
};

export default function ResumePage() {
  return (
    <article className="pt-16">
      <section className="mx-auto max-w-5xl px-5 pt-16 sm:px-8">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-accent">
            ◦ Document
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-8">
            <h1 className="font-display text-5xl font-bold uppercase tracking-tight sm:text-6xl">
              Résumé
            </h1>
            <a
              href={site.resumeUrl}
              download
              className="group inline-flex items-center gap-2 rounded border border-accent/50 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent-soft"
            >
              <Download size={15} className="transition-transform group-hover:translate-y-0.5" />
              Download PDF
            </a>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <Reveal>
          <div className="relative rounded-lg border border-line bg-surface/30 p-2">
            <span className="absolute left-3 top-3 z-10 h-4 w-4 border-l border-t border-accent/40" />
            <span className="absolute right-3 top-3 z-10 h-4 w-4 border-r border-t border-accent/40" />
            <span className="absolute bottom-3 left-3 z-10 h-4 w-4 border-b border-l border-accent/40" />
            <span className="absolute bottom-3 right-3 z-10 h-4 w-4 border-b border-r border-accent/40" />

            <object
              data={site.resumeUrl}
              type="application/pdf"
              className="h-[78vh] w-full rounded"
            >
              {/* fallback shown when the PDF isn't present yet */}
              <div className="flex h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
                <FileText size={40} className="text-faint" />
                <p className="font-mono text-sm uppercase tracking-[0.2em] text-muted">
                  Résumé PDF pending
                </p>
                <p className="max-w-sm text-sm leading-relaxed text-faint">
                  Drop{" "}
                  <code className="rounded bg-panel px-1.5 py-0.5 text-accent">
                    arav-patel-resume.pdf
                  </code>{" "}
                  into the{" "}
                  <code className="rounded bg-panel px-1.5 py-0.5 text-accent">
                    /public
                  </code>{" "}
                  folder and it will render right here.
                </p>
                <a
                  href={site.resumeUrl}
                  download
                  className="mt-2 inline-flex items-center gap-2 rounded border border-line px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:border-accent/50 hover:text-accent"
                >
                  <Download size={14} />
                  Download
                </a>
              </div>
            </object>
          </div>
        </Reveal>
      </section>
    </article>
  );
}
