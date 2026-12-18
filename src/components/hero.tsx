"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { ScreenReel, type Clip } from "@/components/screen-reel";

/**
 * Drop files into /public/reel and list them here — the monitor cycles through
 * them in order. Leave the array empty for the boot-screen placeholder.
 *
 * A single entry loops; several play in sequence and advance on `ended`.
 */
const clips: Clip[] = [
  { src: "/reel/final-footage.mp4", label: "Final footage" },
];

/**
 * The room.
 *
 * This used to be a scroll-driven dive — a pinned stage that flew into the
 * monitor and opened the page out of its screen. That's gone, and what's left
 * is deliberately ordinary: one section, one picture, and a scroll that does
 * what a scroll does. Worth saying out loud, because nearly every number in
 * the stylesheet still exists to serve the one thing that hasn't changed —
 * this is a room in a box, and a room in a box has to be seen whole.
 */
export function Hero() {
  const [reelReady, setReelReady] = useState(false);

  /* ------------------------------------------------------------------
     When the reel is allowed to start downloading.

     The monitor is a ninth of the room's width, so the reel is never what
     anyone looks at first — the render is. It waits for idle, meaning the
     browser has finished the work that matters and the render, which is what
     the preloader blocks on, isn't racing a video for the connection.

     Data Saver is an explicit request not to be sent several megabytes, and a
     2g estimate means the file would arrive long after anyone had scrolled
     past it; the boot screen is the better answer to both. Nothing here is
     behind a breakpoint — a phone on wifi gets the reel, a laptop tethered to
     a bad signal doesn't.
  ------------------------------------------------------------------- */
  useEffect(() => {
    const link = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (link?.saveData || /(^|-)2g$/.test(link?.effectiveType ?? "")) return;

    const ready = () => setReelReady(true);

    /* `requestIdleCallback` has no Safari support, hence the timeout arm; the
       `timeout` option is the same idea for browsers that do have it, so a
       busy main thread can't defer this forever. */
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(ready, { timeout: 2500 })
        : window.setTimeout(ready, 1500);

    return () => {
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle);
      }
    };
  }, []);

  return (
    <section
      id="hero"
      /* No `overflow-hidden`. The floor's light runs past the foot of the
         frame by design, and clipping it draws a horizontal line across the
         one thing that is supposed to have no edges. The frame overhangs
         sideways on a phone, which `overflow-x: clip` on the body already
         takes care of without a scrollbar.

         `z-10` for the same reason from the other direction: About is opaque
         and comes after, so without it the section below cuts the same line
         the section's own overflow would have. What spills lands in About's
         top padding, where there is nothing to sit under it. */
      className="relative z-10 flex w-full items-center justify-center"
      style={{ height: "var(--hero-h)" }}
    >
      {/* ------------------------------------------------------------
          The frame: a box cut to the render's own ratio, centred, then
          nudged down by `--hero-drop` to clear the header. Every screen
          coordinate in the stylesheet is a percentage of this box, which is
          what keeps the reel welded to the monitor at every size.

          On a phone it is wider than the viewport and overflows both sides
          evenly. The render is a cutout, so what hangs over the edge is
          transparent — there is nothing out there to see.
      ------------------------------------------------------------- */}
      <div
        className="relative shrink-0"
        style={{
          width: "var(--hero-frame-w)",
          aspectRatio: "var(--hero-ar)",
          transform: "translateY(var(--hero-drop))",
          /* So the floor's blur can be stated in `cqw` and scale with the
             room instead of with the viewport — on a phone the frame is
             nearly twice the viewport's width, and the two part company. */
          containerType: "inline-size",
        }}
      >
        {/* The floor the room stands on and the shadow it casts there, both
            drawn under the render so the room's own silhouette is what blocks
            them. See `.hero-floor`. */}
        <div aria-hidden className="hero-floor pointer-events-none" />
        <div aria-hidden className="hero-contact pointer-events-none" />

        {/* ------------------------------------------------------------
            A plain `img` rather than next/image. Every screen coordinate in
            the stylesheet is a percentage measured off this exact file, so
            what has to be guaranteed here is that this file is what loads —
            no srcset, no breakpoint, no second framing whose monitor sits
            somewhere else.

            `object-contain` inside a box cut to the render's own ratio is a
            no-op by construction. It stays as the honest description of what
            the element is doing, and as insurance: if the ratio and the file
            ever drift apart, the picture letterboxes instead of silently
            cropping the monitor out of its measured position.
        ------------------------------------------------------------- */}
        <img
          src="/hero/new-room-2.webp"
          alt="An isometric cutaway of a bedroom studio at night: someone at a wooden desk with a widescreen monitor, keyboard and speakers, a desk lamp throwing warm light across the wall, a PC tower glowing under the desk, and framed América de Cali, GTA San Andreas, Manchester United and Eminem posters above."
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-contain"
        />

        <ScreenReel clips={reelReady ? clips : []} />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        aria-hidden
        className="pointer-events-none absolute right-6 bottom-8 flex items-center gap-3 sm:right-8"
      >
        <span className="font-mono text-[0.625rem] tracking-[0.2em] text-haze-500 uppercase">
          Scroll
        </span>
        <span className="relative h-10 w-px overflow-hidden bg-white/12">
          <span
            className="absolute inset-x-0 h-4 bg-neon-cyan"
            style={{ animation: "scroll-hint 2.4s ease-in-out infinite" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
