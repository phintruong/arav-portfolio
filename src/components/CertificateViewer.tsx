"use client";

import { ExternalLink, Eye, X } from "lucide-react";
import { useId, useRef } from "react";

type CertificateViewerProps = {
  src: string;
  title: string;
};

export function CertificateViewer({ src, title }: CertificateViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  const isPdf = /\.pdf(?:$|[?#])/i.test(src);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="control-target control-surface meta-label inline-flex items-center gap-2 rounded border border-accent/50 px-3 text-accent transition-colors hover:bg-accent-soft"
        aria-label={`View ${title} certificate`}
      >
        <Eye size={15} aria-hidden="true" />
        View
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onClose={() => triggerRef.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto h-[min(82dvh,760px)] max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-4xl overflow-hidden border-0 bg-transparent p-0 text-fg backdrop:bg-bg/85 backdrop:backdrop-blur-sm sm:w-[92vw]"
      >
        <div className="carbide flex h-full flex-col overflow-hidden rounded-lg border border-accent/35 shadow-[0_24px_80px_rgba(0,0,0,0.72)]">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-3 py-2 sm:px-5 sm:py-3">
            <div className="min-w-0">
              <p className="meta-label text-accent">Credential archive</p>
              <h2
                id={headingId}
                className="truncate font-display text-sm font-semibold uppercase tracking-tight text-fg sm:text-base"
              >
                {title}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={src}
                aria-label={`Open ${title} certificate document`}
                className="control-target control-surface meta-label inline-flex items-center gap-2 rounded border border-line bg-surface/70 px-3 text-muted transition-colors hover:border-accent/50 hover:text-accent"
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span className="hidden sm:inline">Open document</span>
              </a>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="control-target control-surface meta-label inline-flex shrink-0 items-center gap-2 rounded border border-line bg-surface/70 px-3 text-muted transition-colors hover:border-accent/50 hover:text-accent"
                aria-label="Close certificate viewer"
              >
                <X size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </header>

          <div className="panel-inset min-h-0 flex-1 overflow-hidden bg-[#05070b] p-2 sm:p-3">
            {isPdf ? (
              <object
                data={src}
                type="application/pdf"
                aria-label={`${title} certificate`}
                className="h-full w-full rounded-sm border-0 bg-[#f5f7fa]"
              >
                <div className="grid h-full place-items-center p-6 text-center text-bg">
                  <div>
                    <p>This browser cannot embed the PDF.</p>
                    <a
                      className="control-target mt-4 inline-flex items-center text-blue-800 underline"
                      href={src}
                    >
                      Open certificate document
                    </a>
                  </div>
                </div>
              </object>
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
