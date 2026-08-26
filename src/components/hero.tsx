"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionStyle,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { ScreenReel, type Clip } from "@/components/screen-reel";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useTravelProgress } from "@/hooks/use-travel-progress";
import { site } from "@/lib/site";

/**
 * Drop files into /public/reel and list them here — the monitor cycles through
 * them in order. Leave the array empty for the boot-screen placeholder.
 *
 * A single entry loops; several play in sequence and advance on `ended`.
 */
const clips: Clip[] = [
  { src: "/reel/final-footage.mp4", label: "Final footage" },
];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  /* Doubles as the mount gate: a media query is false on the server and on the
     first client render, so the fixed stage is never part of the markup React
     hydrates — it arrives afterwards, on viewports that asked for motion. */
  const dive = useMediaQuery("(prefers-reduced-motion: no-preference)");

  const [reelReady, setReelReady] = useState(false);

  /* ------------------------------------------------------------------
     The section is *only* the runway — the stage over it is fixed, not
     sticky, and takes no space in the flow. That's what makes the ending
     work: About sits immediately below the runway, so the moment the travel
     finishes it is already at the top of the viewport, with nothing left over
     to scroll through. A sticky stage would have parked a whole viewport of
     spent hero between the two.

     Progress therefore runs 0 → 1 across exactly the runway: 0 on load, 1 at
     the frame where About lands.

     It's measured off the section's own rect on every frame rather than with
     `useScroll({ target })`. That hook resolves the target's geometry once and
     re-measures on resize — and this section resizes without one: it is
     100svh on the server and 70svh after `dive` flips at hydration, and its
     only child is `position: fixed`, so there is no in-flow content whose
     change would give the measurement a reason to refresh. A stale range
     leaves progress short of 1, the stage never finishes dissolving, and it
     sits over the rest of the page as an opaque black sheet. Reading the rect
     live can't go stale: `-top / height` is the ratio by definition, whatever
     the section currently measures.
  ------------------------------------------------------------------- */
  /* ------------------------------------------------------------------
     Raw scroll position is a step function: it arrives one event at a time,
     and on a phone those samples are coarse and irregular — during momentum
     scrolling the browser batches them, and rAF is throttled alongside. Driving
     the zoom straight off that reproduces every gap in the sampling as a
     stutter.

     So the visuals run off a spring instead. It chases the scroll rather than
     being welded to it, filling the gaps between samples with continuous
     motion. Stiff enough to feel locked to the finger on a desktop, loose
     enough to smooth over a phone's sampling. Lenis already does this for the
     page's own scrolling, but only for the wheel — `syncTouch` is off, so on
     touch this is the only smoothing there is.
  ------------------------------------------------------------------- */
  const travel = useTravelProgress(sectionRef, { enabled: dive });
  const progress = useSpring(travel, {
    stiffness: 260,
    damping: 40,
    restDelta: 0.0004,
  });

  /* ------------------------------------------------------------------
     When the reel is allowed to start downloading. It plays at every size now,
     which makes the timing matter more rather than less: on a phone this is the
     heaviest file on the page arriving over the slowest connection, so it waits
     for whichever of two signals comes first.

     Idle, meaning the browser has finished the work that matters. The hero
     photograph is what the preloader blocks on and what the visitor actually
     looks at first; the reel must not be racing it for the same connection.

     Or the first pixel of scroll, because that's someone heading for the
     monitor. The screen is unreadably small until the zoom is well underway,
     so this still buys the file most of a second before it can be seen —
     waiting costs nothing, and loading eagerly would have cost the bandwidth
     of everyone who never scrolls at all.
  ------------------------------------------------------------------- */
  useEffect(() => {
    /* The one case that still opts out. Data Saver is an explicit request not
       to be sent several megabytes, and a 2g estimate means the file would
       arrive long after the monitor had already been and gone — the boot screen
       is the better answer for both. Nothing here is behind a breakpoint: a
       phone on wifi gets the reel, a laptop tethered to a bad signal doesn't. */
    const link = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (link?.saveData || /(^|-)2g$/.test(link?.effectiveType ?? "")) return;

    const ready = () => setReelReady(true);
    const stopWatchingScroll = travel.on("change", (v) => {
      if (v > 0) ready();
    });

    /* `requestIdleCallback` has no Safari support, hence the timeout arm; the
       `timeout` option is the same idea for browsers that do have it, so a busy
       main thread can't defer this forever. */
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(ready, { timeout: 2500 })
        : window.setTimeout(ready, 1500);

    return () => {
      stopWatchingScroll();
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle);
      }
    };
  }, [travel]);

  /* Read back from CSS rather than declared here, because it differs by
     breakpoint — the portrait frame starts closer to the monitor and so needs
     less travel. Sampled on resize only; `getComputedStyle` is far too
     expensive to touch on a scroll frame. */
  const diveScale = useMotionValue(2.4);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !dive) return;

    const readScale = () => {
      const v = parseFloat(
        getComputedStyle(el).getPropertyValue("--hero-dive-scale"),
      );
      if (v > 1) diveScale.set(v);
    };

    readScale();
    window.addEventListener("resize", readScale);
    return () => window.removeEventListener("resize", readScale);
  }, [dive, diveScale]);

  const scale = useTransform<number, number>(
    [progress, diveScale],
    ([p, s]) => 1 + p * (s - 1),
  );
  // Edge vignettes read as dirt on the lens once the camera is moving.
  const scrimOpacity = useTransform(progress, [0, 0.3], [1, 0]);
  const hintOpacity = useTransform(progress, [0, 0.1], [1, 0]);
  // The scanline pattern is 3px, which is a scanline at 1:1 and a stripe at
  // 2.4x. Thinning it out as we close in keeps the texture from coarsening.
  const scanlines = useTransform(progress, [0.2, 1], [1, 0.45]);

  /* ------------------------------------------------------------------
     The arrival.

     There is deliberately no copy of About in here. An earlier pass drew one,
     matched it to the real section and cross-faded between the two — and that
     is exactly where the blip came from: the fixed copy is nailed to the
     viewport while the real section is still travelling, so the swap put two
     near-identical layers a few pixels apart on screen at once.

     So: nothing to swap. The stage simply dissolves, and the real section is
     what comes through it, rising the last ~80px into place as it does. One
     element, one position, nothing to line up.

       .45 → .72   About surfaces on the monitor, still inside the glass
       .82 → 1     the page opens out of the centre of the screen

     The opening is geometry, not light. An earlier pass ended on a cyan
     blow-out — a CRT changing channel — and it read as a haze sitting on top
     of the picture rather than as a transition. This is a hard-edged
     rectangle instead: a keyhole clipped out of the stage, growing from the
     dead centre of the monitor until it has eaten the whole viewport, with
     the real section showing through it the entire way. No glow, no colour
     cast, nothing overlaying the photograph — the page simply opens where the
     screen is.

     The polygon walks the viewport clockwise, then back in to trace the hole
     anticlockwise, which punches it out. At rest the four inner points are
     coincident at the centre, so the hole has no area and the stage is whole.
  ------------------------------------------------------------------- */
  const screenAbout = useTransform(progress, [0.45, 0.72], [0, 1]);
  const opening = useTransform(progress, [0.82, 1], [0, 1]);
  // Smoothstep, so the rectangle leaves and arrives without a visible corner
  // in its velocity.
  const o = useTransform(opening, (t) => t * t * (3 - 2 * t));
  const clipPath = useMotionTemplate`polygon(\
0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, \
calc(50% - ${o} * 55vw) calc(50% - ${o} * 55vh), \
calc(50% - ${o} * 55vw) calc(50% + ${o} * 55vh), \
calc(50% + ${o} * 55vw) calc(50% + ${o} * 55vh), \
calc(50% + ${o} * 55vw) calc(50% - ${o} * 55vh), \
calc(50% - ${o} * 55vw) calc(50% - ${o} * 55vh))`;
  /* A belt-and-braces teardown. The stage is a full-viewport fixed layer, so
     if it ever fails to open all the way it hides the entire site behind it.
     Taking it out of rendering once it's spent means the worst a mistimed
     reveal can cost is a visual glitch, not the rest of the page.

     Deliberately off the raw travel and not the spring: a spring approaches
     its target asymptotically and settles only within `restDelta`, so a
     threshold this close to 1 is not guaranteed to be crossed. The raw value
     is clamped and reaches exactly 1. */
  const stageVisibility = useTransform(travel, (p: number) =>
    p >= 0.999 ? "hidden" : "visible",
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative w-full"
      style={{ height: dive ? "var(--hero-runway)" : "100svh" }}
    >
      <motion.div
        style={dive ? { clipPath, visibility: stageVisibility } : undefined}
        className={
          dive
            ? "pointer-events-none fixed inset-0 z-30 overflow-hidden bg-ink-900"
            : "relative h-full w-full overflow-hidden bg-ink-900"
        }
      >
        {/* ------------------------------------------------------------
            The photo box hangs off the monitor's screen rather than its own
            centre: it's pushed back by the screen centroid, which leaves that
            centroid sitting exactly in the middle of the viewport. The zoom is
            anchored to the same point, so the screen is dead centre at every
            scale — at rest, mid-travel and at full proximity — with no
            correction needed along the way.
        ------------------------------------------------------------- */}
        <motion.div
          className="absolute top-1/2 left-1/2"
          style={
            {
              width: "var(--hero-cover-w)",
              aspectRatio: "var(--hero-ar)",
              x: "calc(-1 * var(--screen-cx))",
              y: "calc(-1 * var(--screen-cy))",
              transformOrigin: "var(--screen-cx) var(--screen-cy)",
              ...(dive
                ? {
                    scale,
                    "--reel-scanlines": scanlines,
                    willChange: "transform",
                  }
                : null),
            } as MotionStyle
          }
        >
          {/* ------------------------------------------------------------
              Art direction, so this is a `picture` rather than next/image.
              The two files are different framings of the same room, not two
              sizes of one image, and every screen coordinate above is
              measured per file — loading the wrong one doesn't just look
              wrong, it puts the zoom's target in the wrong place. `picture`
              with a media source is the only way to guarantee a phone
              downloads the portrait frame and nothing else; rendering both
              and hiding one costs a wasted couple of megabytes.
          ------------------------------------------------------------- */}
          <picture>
            <source media="(max-width: 767px)" srcSet="/hero/Mobile.png" />
            <img
              src="/hero/setup.png"
              alt="A desk at night: a Samsung flat panel, a beige AMD Athlon tower, and walls covered in Grand Theft Auto: Vice City, Manchester United, Madness and Club América posters, lit only by a desk lamp."
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 size-full object-contain"
            />
          </picture>

          <ScreenReel clips={reelReady ? clips : []}>
            {dive && (
              <motion.div
                style={{ opacity: screenAbout }}
                className="absolute inset-0"
              >
                {/* ------------------------------------------------
                    Counter-scale. This layer lives inside the box being
                    zoomed, so it's laid out `--hero-dive-scale` times
                    oversized and scaled back down by the same factor: the two
                    cancel at full proximity and the type renders at its
                    honest size, authored in normal units. Percentages resolve
                    against the screen itself, so the geometry is exact — no
                    viewport arithmetic, nothing to drift by a scrollbar.
                ------------------------------------------------- */}
                <div
                  style={{
                    width: "calc(100% * var(--hero-dive-scale))",
                    height: "calc(100% * var(--hero-dive-scale))",
                    transform: "scale(calc(1 / var(--hero-dive-scale)))",
                    transformOrigin: "top left",
                  }}
                  /* The portrait frame lands on a screen roughly a third the
                     area of the desktop one, so the type steps down with the
                     breakpoint. It can't scale with `vw`: viewport units
                     ignore the counter-scale and would come out the wrong
                     size at the end of the travel. */
                  /* Flat and neutral. This used to carry the boot screen's
                     teal radial, which stacked with the tube glow into a
                     coloured haze; a page shown on the monitor should read as
                     a page, not as a lit CRT. */
                  className="flex flex-col justify-center gap-3 bg-[linear-gradient(180deg,#0b0d11_0%,#05070a_100%)] px-[8%] md:gap-6 md:px-[9%]"
                >
                  <p className="eyebrow text-[0.5rem] text-neon-lime/70 md:text-[0.6875rem]">
                    01 — About
                  </p>
                  <p className="text-base leading-tight font-medium text-haze-100 md:text-3xl">
                    {site.name}
                  </p>
                  <p className="font-mono text-[0.5rem] tracking-[0.24em] text-neon-cyan/80 uppercase md:text-xs">
                    Product Designer
                  </p>
                </div>
              </motion.div>
            )}
          </ScreenReel>
        </motion.div>

        {/* Scrims, kept shallow so they blend the frame's edges without eating
            into the photograph. They're pulled out of the way as the move
            starts. */}
        <motion.div
          aria-hidden
          style={dive ? { opacity: scrimOpacity } : undefined}
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-900 via-ink-900/40 via-45% to-transparent" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-900/85 via-ink-900/40 to-transparent" />
          <div className="absolute inset-0 shadow-[inset_0_0_120px_24px] shadow-ink-900/60" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          style={dive ? { opacity: hintOpacity } : undefined}
          aria-hidden
          className="pointer-events-none absolute right-6 bottom-8 z-10 flex items-center gap-3 sm:right-8"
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
