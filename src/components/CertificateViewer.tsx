"use client";

import { Eye, X } from "lucide-react";
import { useRef } from "react";

type CertificateViewerProps = {
  src: string;
  title: string;
};

export function CertificateViewer({ src, title }: CertificateViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isPdf = /\.pdf(?:$|[?#])/i.test(src);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex items-center gap-1.5 rounded border border-accent/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        aria-label={`View ${title} certificate`}
      >
        <Eye size={12} aria-hidden="true" />
        View
      </button>

      <dialog
        ref={dialogRef}
        aria-label={`${title} certificate viewer`}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto h-[82vh] max-h-[760px] w-[92vw] max-w-4xl overflow-hidden border-0 bg-transparent p-0 text-fg backdrop:bg-bg/85 backdrop:backdrop-blur-sm"
      >
        <div className="carbide flex h-full flex-col overflow-hidden rounded-lg border border-accent/35 shadow-[0_24px_80px_rgba(0,0,0,0.72)]">
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-accent">
                Credential archive
              </p>
              <h2 className="truncate font-display text-sm font-semibold uppercase tracking-tight text-fg sm:text-base">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex shrink-0 items-center gap-2 rounded border border-line bg-surface/70 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              aria-label="Close certificate viewer"
            >
              <X size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </header>

          <div className="panel-inset min-h-0 flex-1 overflow-hidden bg-[#05070b] p-2 sm:p-3">
            {isPdf ? (
              <iframe
                src={src}
                title={`${title} certificate`}
                className="h-full w-full rounded-sm border-0 bg-white"
              />
            ) : (
              // Certificate files are owner-provided documents whose original
              // dimensions should be preserved inside the viewer.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={`${title} certificate`}
                className="h-full w-full object-contain"
              />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
