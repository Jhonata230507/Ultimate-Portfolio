"use client";

import Image from "next/image";
import { useRef } from "react";

import { useMediaQuery } from "@/hooks/use-media-query";
import { site } from "@/lib/site";

function DocumentIcon() {
  return (
    <svg viewBox="0 0 16 16" className="ml-2 size-3.5" aria-hidden fill="none">
      <path
        d="M9.5 1.5H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5l-3.5-3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.25 1.75V5.25h3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Opens the CV in a panel over the page rather than handing over a file.
 *
 * Built on the native `<dialog>` because `showModal()` already does the things
 * a hand-rolled overlay gets wrong: Escape closes it, focus is trapped inside
 * and restored on close, and everything behind it goes inert for assistive
 * tech. None of that is worth reimplementing.
 *
 * What fills the panel differs by device, because the constraint does. A
 * desktop panel is wide enough to show a page of the PDF itself at readable
 * size. A phone can't embed a PDF at all — iOS renders one page with no way to
 * scroll it, Android generally declines — so it shows a picture of the page
 * instead, which scrolls and pinch-zooms like any other image.
 */
export function CvViewer({
  doc,
  image,
  className,
}: {
  doc: string;
  image: string | null;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  /* False on the server, which is the safe way round: the markup that renders
     without JS is the plain link to the document. */
  const canEmbedPdf = useMediaQuery("(min-width: 768px)");
  const inPanel = canEmbedPdf || image !== null;

  /* Nothing to show in place — a phone with no page image. The browser's own
     viewer is a better answer than a broken panel. */
  if (!inPanel) {
    return (
      <a href={doc} target="_blank" rel="noreferrer noopener" className={className}>
        View CV
        <DocumentIcon />
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={className}
      >
        View CV
        <DocumentIcon />
      </button>

      <dialog
        ref={dialogRef}
        /* The dialog's own box is the area around the panel, so a click that
           lands on it is a click on the backdrop. `::backdrop` itself can't be
           a click target. */
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current.close();
        }}
        /* Full bleed on a phone. A panel inset inside an already narrow screen
           wastes the only dimension that matters for reading a page. */
        className={`max-w-none border-white/12 bg-ink-800 p-0 text-haze-100 backdrop:bg-ink-900/85 ${
          canEmbedPdf
            ? "m-auto w-[min(64rem,92vw)] rounded-2xl border"
            : "m-0 h-[100dvh] w-screen rounded-none"
        }`}
      >
        <div
          className={`flex flex-col ${
            canEmbedPdf ? "h-[min(86svh,56rem)]" : "h-full"
          }`}
        >
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-5">
            <p className="font-mono text-[0.625rem] tracking-[0.22em] text-haze-500 uppercase">
              {site.name} — CV
            </p>

            <div className="flex items-center gap-1">
              {/* An out for anything the panel can't handle — and on a phone,
                  the route to the real document rather than a picture of it. */}
              <a
                href={doc}
                target="_blank"
                rel="noreferrer noopener"
                className="rounded-full px-3 py-1.5 text-xs whitespace-nowrap text-haze-300 transition-colors duration-300 hover:text-haze-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-cyan"
              >
                Open PDF
              </a>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close"
                className="grid size-8 shrink-0 place-items-center rounded-full text-haze-300 transition-colors duration-300 hover:bg-white/8 hover:text-haze-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-cyan"
              >
                <svg viewBox="0 0 16 16" className="size-4" aria-hidden fill="none">
                  <path
                    d="m4 4 8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {canEmbedPdf ? (
            /* White, because a PDF page is white and the panel shouldn't flash
               dark behind it while the viewer loads. */
            <iframe
              src={doc}
              title={`${site.name} — CV`}
              className="min-h-0 flex-1 bg-white"
            />
          ) : (
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-white">
              {/* `width`/`height` of 0 with `sizes` is Next's idiom for an image
                  whose dimensions aren't known at build: the CSS sizes it and
                  the optimiser still resizes and re-encodes. That matters here
                  — the source is a 767KB JPEG of a letter page, and this is the
                  one device that shouldn't be sent it. */}
              <Image
                src={image!}
                alt={`${site.name} — curriculum vitae`}
                width={0}
                height={0}
                sizes="100vw"
                className="h-auto w-full"
              />
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
