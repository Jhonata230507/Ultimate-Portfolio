"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useLenis } from "lenis/react";
import { useEffect, useState } from "react";

import { GUTTER } from "@/lib/layout";
import { site } from "@/lib/site";

/* How long the panel is on screen before it starts to leave. */
const SHOW = 1600;
/* Floor on the time between progress reaching 1 and the panel lifting, so the
   fill always completes on screen. It has to clear the spring's own settling
   time, or the bar leaves while still easing toward the end — the one thing a
   loading bar mustn't do. */
const SETTLE = 1000;
/* Hard ceiling, so the worst case is bounded rather than however long the
   heaviest image takes. Anything still in flight arrives underneath — nothing
   should be able to hold the site behind a loading screen. */
const MAX_WAIT = 3000;

export function Preloader() {
  const reduceMotion = useReducedMotion();
  const lenis = useLenis();
  const [done, setDone] = useState(false);
  const [percent, setPercent] = useState(0);

  /* Set in steps as things actually land, then smoothed — a spring is what
     turns a handful of discrete jumps into a bar that moves continuously. */
  const progress = useMotionValue(0);
  /* ------------------------------------------------------------------
     Slow on purpose, and it has to be slower every time the panel gets longer.

     There are only about three things to wait on — the hero render, the
     portrait, the fonts — so real progress arrives as three large jumps rather
     than a trickle. A stiff spring snaps to each one and then sits still, which
     is what makes a bar look like it's stalling; worse, on a warm cache it
     would reach the end in a few hundred milliseconds and then sit full for
     the rest of the second and a half, which reads as broken rather than as
     unhurried. Tuned to take roughly three quarters of a second to travel, so
     the fill uses the window rather than waiting it out.

     Slightly overdamped, so it eases in without overshoot — a bar that springs
     past its own end and settles back is obviously wrong.
  ------------------------------------------------------------------- */
  const fill = useSpring(progress, {
    stiffness: 24,
    damping: 11,
    restDelta: 0.001,
  });

  useMotionValueEvent(fill, "change", (v) => {
    const next = Math.round(Math.min(1, Math.max(0, v)) * 100);
    setPercent((prev) => (prev === next ? prev : next));
  });

  useEffect(() => {
    /* ----------------------------------------------------------------
       Real progress, not a scripted crawl to 90%. The page is prerendered,
       so every image is already in the markup by the time this hydrates —
       which means they can be counted, and the hero render, by far the
       heaviest thing here, is the one the bar is really tracking. Fonts get a
       slot of their own because a headline that reflows after the screen
       lifts undoes the point of having waited.
    ---------------------------------------------------------------- */
    const images = Array.from(document.images);
    const total = images.length + 1;
    let loaded = images.filter((img) => img.complete).length;
    let settled = false;

    const started = performance.now();

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      progress.set(1);
      /* Whichever is longer: the rest of the second, or enough time for the
         fill to arrive. `max` rather than a sum — adding them would push a
         warm cache past a second for no reason, while a load that finishes at
         900ms would still get its full settle. */
      const wait = Math.max(SHOW - (performance.now() - started), SETTLE);
      window.setTimeout(() => setDone(true), wait);
    };

    const advance = () => {
      loaded += 1;
      progress.set(Math.min(1, loaded / total));
      if (loaded >= total) finish();
    };

    progress.set(Math.min(0.9, loaded / total));

    const pending = images.filter((img) => !img.complete);
    for (const img of pending) {
      /* `error` advances too. A 404 is a resolved question — the bar should
         report that it's no longer waiting, not stall on it. */
      img.addEventListener("load", advance, { once: true });
      img.addEventListener("error", advance, { once: true });
    }

    document.fonts.ready.then(advance).catch(advance);

    const timeout = window.setTimeout(finish, MAX_WAIT);

    if (loaded >= total) finish();

    return () => {
      window.clearTimeout(timeout);
      for (const img of pending) {
        img.removeEventListener("load", advance);
        img.removeEventListener("error", advance);
      }
    };
  }, [progress]);

  /* Nothing should scroll behind a loading screen: the page is somewhere
     else by the time the screen lifts, and the lift reads as a jump. Lenis
     owns the scroll, so it's the thing that has to be told; the
     `.lenis-stopped` rule already in globals.css handles the overflow. */
  useEffect(() => {
    if (!lenis) return;
    if (done) lenis.start();
    else lenis.stop();
  }, [done, lenis]);

  return (
    <>
      {/* Outside `AnimatePresence`, which tracks motion children and shouldn't
          be handed a style tag. Without scripting there is nothing to take the
          screen down and the site would be a blank panel — the page itself is
          readable without JS, the loading screen is the only part that isn't. */}
      <noscript>
        <style>{`#preloader{display:none}`}</style>
      </noscript>

      <AnimatePresence>
        {!done && (
        <motion.div
          id="preloader"
          /* Lifts away rather than dissolving, so the hero is uncovered
             instead of faded up through it. */
          exit={reduceMotion ? { opacity: 0 } : { y: "-100%" }}
          transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-ink-900"
        >
          <div className={`${GUTTER} flex flex-col items-center text-center`}>
            <motion.p
              initial={reduceMotion ? undefined : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="eyebrow mb-3"
            >
              {site.discipline}
            </motion.p>

            <motion.p
              initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="text-[clamp(1.75rem,6vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.03em] text-balance"
            >
              {site.name}
            </motion.p>

            {/* Held to a short measure rather than the full column. Centred,
                a rule running the width of the page reads as a divider under
                the name instead of as a bar that's filling. */}
            <div className="mt-8 h-px w-56 overflow-hidden bg-white/12 sm:w-72">
              <motion.div
                style={{ scaleX: fill }}
                className="h-full origin-left bg-neon-cyan"
              />
            </div>

            <div className="mt-3 flex w-56 items-baseline justify-between font-mono text-[0.625rem] tracking-[0.24em] text-haze-500 uppercase sm:w-72">
              <span>Loading</span>
              <span className="tabular-nums">
                {percent.toString().padStart(3, "0")}
              </span>
            </div>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
