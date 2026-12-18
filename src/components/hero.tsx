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
  const diveScale = useMotionValue(4.9);
  /* The monitor's lean, in degrees, read back the same way and for the same
     reason — it's one number, the stylesheet owns it, and both the reel and
     the move that undoes it have to be working from the same copy. */
  const lean = useMotionValue(20.09);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !dive) return;

    const read = () => {
      const style = getComputedStyle(el);
      const s = parseFloat(style.getPropertyValue("--hero-dive-scale"));
      if (s > 1) diveScale.set(s);
      const l = parseFloat(style.getPropertyValue("--screen-lean"));
      if (Number.isFinite(l)) lean.set(l);
    };

    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [dive, diveScale, lean]);

  const scale = useTransform<number, number>(
    [progress, diveScale],
    ([p, s]) => 1 + p * (s - 1),
  );

  /* ------------------------------------------------------------------
     Coming round to the front of the screen.

     The room is an isometric cutaway, so the monitor is turned away from the
     camera and its glass leans `--screen-lean` out of the horizontal. Flying
     straight at it lands on a reel you are still reading at an angle, which
     is not what anyone wants to watch.

     So the frame shears by the negative of that lean on the way in, and by
     the end the monitor is square to the camera. The whole frame, not the
     glass: shearing the reel alone would straighten the picture inside a
     bezel that is still turned, which looks like a bug rather than a move.
     Doing it to the picture as a whole takes the bezel, the wall behind it
     and the reel's own `skewY` along, and the reel — laid out flat and
     sheared *into* the glass — comes out flat again, exactly as the lean it
     was given cancels.

     It starts after the push-in has, and finishes before About surfaces on
     the screen at .45–.72. By then the frame is wide enough that the rest of
     the room has left the viewport, so what the shear is visibly doing is
     turning a monitor rather than racking a room over. Smoothstepped, so the
     turn has no corner in it at either end.
  ------------------------------------------------------------------- */
  const squareOn = useTransform(progress, [0.2, 0.75], [0, 1], { clamp: true });
  const skewY = useTransform<number, number>(
    [squareOn, lean],
    ([t, l]) => -l * t * t * (3 - 2 * t),
  );
  // Edge vignettes read as dirt on the lens once the camera is moving.
  const scrimOpacity = useTransform(progress, [0, 0.3], [1, 0]);
  const hintOpacity = useTransform(progress, [0, 0.1], [1, 0]);
  // The scanline pattern is 3px, which is a scanline at 1:1 and a plank at
  // 4.9x. Thinning it out as we close in keeps the texture from coarsening.
  const scanlines = useTransform(progress, [0.2, 1], [1, 0.3]);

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
  /* ------------------------------------------------------------------
     The camera move.

     The frame hangs off `transformOrigin`, which is pinned to the screen's
     centroid, so the zoom closes on the monitor whatever else is going on.
     What these two do is slide the frame underneath that zoom: at rest they
     put the *render's* own centre in the middle of the viewport, which is the
     composition the room was built for, and by the end they have walked it
     over to the screen's centroid, which is where the opening keyhole is.

     The two had to be the same point in the old photograph, because the
     monitor was most of the frame; here it is 9% of a room, and anchoring the
     rest state to it would hang the diorama six percent off-centre for the
     whole time anyone is looking at it. Translation is applied before scale in
     the matrix, so these stay in the frame's own unscaled percentages the
     whole way — no correction for how far in the zoom has got.

     `--hero-drop` is the third term and the odd one out: it's the only part
     of this that isn't about the render at all. The room is centred on the
     viewport without it, and the viewport has a header across the top of it,
     so the room is centred on a space that is shorter than the one it was
     measured against. The drop seats it in the space that's actually free.
     It's spent on the way in, because by the end there is no room on screen
     to seat — only the screen, which has to finish dead centre.
  ------------------------------------------------------------------- */
  const closing = useTransform(progress, (p: number) => 1 - p);
  const frameX = useMotionTemplate`calc(-50% - ${progress} * var(--screen-dx))`;
  const frameY = useMotionTemplate`calc(-50% + ${progress} * var(--screen-dy-up) + ${closing} * var(--hero-drop))`;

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
            The render, pinned to the stage. The zoom is anchored to the
            screen's centroid, so the monitor holds still under it at every
            scale with no correction along the way; where the frame sits
            behind that anchor is `frameX`/`frameY`'s job, and it moves —
            the room is centred at rest, the screen by the time it lands.
        ------------------------------------------------------------- */}
        <motion.div
          className="absolute top-1/2 left-1/2"
          style={
            {
              width: "var(--hero-cover-w)",
              aspectRatio: "var(--hero-ar)",
              x: dive ? frameX : "-50%",
              /* The reduced-motion frame never dives, so it keeps the
                 drop for good — it's the rest state, permanently. */
              y: dive ? frameY : "calc(-50% + var(--hero-drop))",
              transformOrigin: "var(--screen-cx) var(--screen-cy)",
              ...(dive
                ? {
                    scale,
                    /* Uniform scale commutes with a shear, so these two don't
                       care which order the matrix puts them in — and both are
                       about the same origin, the screen's centroid, which is
                       therefore the one point on the frame that neither of
                       them moves. */
                    skewY,
                    "--reel-scanlines": scanlines,
                    willChange: "transform",
                  }
                : null),
            } as MotionStyle
          }
        >
          {/* ------------------------------------------------------------
              A plain `img` rather than next/image. Every screen coordinate in
              the stylesheet is a percentage measured off this exact file, so
              what has to be guaranteed here is that this file is what loads —
              no srcset, no breakpoint, no second framing whose monitor sits
              somewhere else. One render serves every viewport; `cover` and
              the dive do the rest.

              `object-contain` inside a box cut to the render's own ratio is
              a no-op by construction. It stays as the honest description of
              what the element is doing, and as insurance: if the ratio and
              the file ever drift apart, the picture letterboxes instead of
              silently cropping the monitor out of its measured position.
          ------------------------------------------------------------- */}
          <img
            src="/hero/new-room.jpeg"
            alt="An isometric cutaway of a bedroom studio at night: someone at a wooden desk with a widescreen monitor, keyboard and speakers, a desk lamp throwing warm light across the wall, a PC tower glowing under the desk, and framed América de Cali, GTA San Andreas, Manchester United and Eminem posters above."
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 size-full object-contain"
          />

          {/* Dissolves the render's own border into the page, so the bars
              beside a fitted frame don't show their edge. See
              `.hero-frame-fade`. */}
          <div
            aria-hidden
            className="hero-frame-fade pointer-events-none absolute inset-0"
          />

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
                  /* A phone lands on a screen a fraction of the area the
                     desktop one ends at, so the type steps down with the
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
