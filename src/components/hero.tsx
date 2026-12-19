"use client";

import { motion, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { ScreenReel, type Clip } from "@/components/screen-reel";
import { useTravelProgress } from "@/hooks/use-travel-progress";

/**
 * Drop files into /public/reel and list them here — the monitor cycles through
 * them in order. Leave the array empty for the boot-screen placeholder.
 *
 * A single entry loops; several play in sequence and advance on `ended`.
 */
const clips: Clip[] = [
  { src: "/reel/final-footage.mp4", label: "Final footage" },
];

/* ------------------------------------------------------------------
   The far layer of the hand-off into About.

   LAG is how far the room slides *down* its own frame across the hand-off,
   as a share of the frame's height. The hero moves its whole height in that
   time, so the room ends up covering less ground than the page does — 0.72x
   to 0.79x of it, across every viewport worth checking — and reads as
   something further away than the words arriving over it.

   It was 38% first, which looks better on its own and is the wrong number: a
   room that hangs back that far is still on screen when About's first line
   arrives. 30% is the most lag the fade below can cover.

   SHRINK goes with it. Travelling slowly is the only cue a flat layer has,
   and on its own it's ambiguous enough to pass for sluggish scrolling;
   something getting smaller at the same time can only be going away.

   FADE is where it hands over: the room is on top of About, not under it —
   the floor's light has to stay un-clipped while it's still the thing you're
   looking at — so it has to leave of its own accord before it's over
   anything that can be read. Starting at 0.12 rather than 0 keeps it at full
   strength through the first flick of the wheel, which is the part most
   people see and then scroll back from.

   The pair is tuned against the geometry rather than by eye. At these values
   the room's lowest opaque pixel never reaches About's first line at an
   opacity worth seeing: the worst case across desktop, laptop, a tall
   portrait window and two phones is ~30px of dark floor at 12%.
------------------------------------------------------------------- */
const LAG = 30;
const SHRINK = 0.92;
const FADE = [0.12, 0.8] as const;

/**
 * The room.
 *
 * This used to be a scroll-driven dive — a pinned stage that flew into the
 * monitor and opened the page out of its screen. That's gone, and what's left
 * is close to ordinary: one section, one picture, and a scroll that mostly
 * does what a scroll does. Worth saying out loud, because nearly every number
 * in the stylesheet still exists to serve the one thing that hasn't changed —
 * this is a room in a box, and a room in a box has to be seen whole.
 *
 * The one thing the scroll does beyond its job is the hand-off into About:
 * the room falls behind the page and recedes while About's content comes up
 * past it faster than the scroll. Two layers at two rates. The far half is
 * here; the near half is `HandoffLift`, around About's content.
 */
export function Hero() {
  const [reelReady, setReelReady] = useState(false);
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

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

  /* The hand-off window: this section's own travel, 0 → 1 as it leaves.

     Measured against the hero's height rather than the viewport's, which is
     not the same thing and matters on a phone — there `--hero-h` is 72svh,
     so the hero's foot never rests on the bottom of the screen and a window
     defined against the viewport would start a third of the way through. The
     room would be pre-faded and pre-shifted before anyone had touched the
     wheel. Its own height is the only distance it is always 0 at. */
  const handoff = useTravelProgress(sectionRef, { enabled: !reduceMotion });

  const roomY = useTransform(handoff, [0, 1], ["0%", `${LAG}%`]);
  const roomScale = useTransform(handoff, [0, 1], [1, SHRINK]);
  const roomOpacity = useTransform(handoff, [FADE[0], FADE[1]], [1, 0]);

  /* Once it's gone, stop paying for it. An `opacity: 0` layer is still a
     composited layer, and this one has a playing video inside it. The
     threshold sits past the end of the fade, so nothing can blink out while
     it's still faintly visible. */
  const roomVisibility = useTransform(handoff, (p: number) =>
    p > 0.9 ? "hidden" : "visible",
  );

  /* The hint has one job and it's done the moment you take its advice. */
  const hintOpacity = useTransform(handoff, [0, 0.12], [1, 0]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      /* `overflow-x-clip`, and emphatically not `overflow-hidden`. The two
         axes want opposite things here. Sideways the frame is enormous — it
         is 1.9x the viewport on a phone so that the *room* inside it can be
         92% of one, and it hangs 121px to 347px off each edge depending on
         the device — and all of that has to go, because a page you can drag
         sideways reads as broken however pretty the thing dragging it is.
         Downwards the floor's light runs past the foot of the frame on
         purpose, and clipping that draws a hard horizontal line across the
         one thing in the picture that is supposed to have no edges.

         `clip` is what makes having both legal: `visible` is only forced up
         to `auto` when it is paired with `scroll`, `auto` or `hidden`, and
         `clip` is on none of those lists. So this clips sideways and spills
         down, and no scroll container is created on either axis.

         It belongs here rather than on `body`, where it also still sits.
         Body's only reaches the viewport by propagation, and propagation
         from body happens only while the root's own overflow is `visible` —
         which Lenis takes away whenever it stops the page. Clipping the
         element that actually overhangs doesn't depend on any of that.

         `z-10` is unrelated and still needed: About is opaque and comes
         after, so without it the section below cuts the same line the
         section's own overflow would have. What spills lands in About's top
         padding, where there is nothing to sit under it. */
      className="relative z-10 flex w-full items-center justify-center overflow-x-clip"
      style={{ height: "var(--hero-h)" }}
    >
      {/* ------------------------------------------------------------
          The far layer.

          Separate element from the frame below on purpose. The frame's own
          transform is measured geometry — `--hero-drop` is what puts the room
          clear of the header — and a scroll-driven effect has no business
          sharing that property with it.

          `w-full` so the `100%` inside `--hero-frame-w` still resolves
          against the section's width. A shrink-wrapped wrapper would have the
          frame's width depending on a box whose width depends on the frame.
      ------------------------------------------------------------- */}
      <motion.div
        className="flex w-full shrink-0 justify-center"
        style={{
          y: roomY,
          scale: roomScale,
          opacity: roomOpacity,
          visibility: roomVisibility,
        }}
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
              drawn under the render so the room's own silhouette is what
              blocks them. See `.hero-floor`. */}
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
      </motion.div>

      {/* ------------------------------------------------------------
          The hint, in the strip under the room.

          Centring the room leaves equal air above and below it — about 90px
          at either end on a desktop — and the lower band is the only part of
          this section with nothing in it. That's where a scroll cue belongs,
          and it's what the band is for now.

          Stacked rather than in a row. Tucked into the bottom-right corner a
          horizontal [label][rule] read as a margin note; dead centre at the
          foot of the picture it has to read as an instruction, and the thing
          it is pointing at is down. The rule is the arrow, so the rule goes
          under the word — which also puts the travel of `scroll-hint`, which
          was always vertical, in line with the way you're being asked to go.

          Two elements for one hint, because the two fades are unrelated and a
          `style` motion value and an `animate` target cannot both own
          `opacity`. Outer: the entrance, once, on a delay. Inner: the scroll,
          every frame. Nested, they multiply, which is what you want — it
          can't fade in after you've already scrolled past needing it.
      ------------------------------------------------------------- */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        aria-hidden
        /* Hidden on a short viewport — see the `max-height` block in
           globals.css. There is no band under the room to stand it in. */
        className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center sm:bottom-8 [@media(max-height:520px)]:hidden"
      >
        <motion.div
          style={{ opacity: hintOpacity }}
          className="flex flex-col items-center gap-2.5"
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
      </motion.div>

    </section>
  );
}
