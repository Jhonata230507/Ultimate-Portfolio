"use client";

import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

import { Reveal, useRevealed } from "@/components/reveal";
import { useTravelProgress } from "@/hooks/use-travel-progress";
import { GUTTER } from "@/lib/layout";
import { processSteps, type ProcessStep } from "@/lib/site";

/* ------------------------------------------------------------------
   The road.

   One geometry, stated once, used by four elements that have to agree to the
   pixel: the unlit track, the lit fill over it, every stop's marker, and the
   terminus. `--rail` is the distance from the left edge of a row to the
   centre of its marker, which is also half the marker's width — that is what
   puts a marker on the line instead of near it, and it is why the marker and
   the grid's first column are the same size at both breakpoints.

   The track is `top-[var(--rail)]`, not `top-0`: a road starts at its first
   stop, not a marker's height above it.
------------------------------------------------------------------- */
const RAIL =
  "absolute top-[var(--rail)] bottom-0 left-[calc(var(--rail)-1px)] w-0.5 rounded-full";

/* The line down the screen that counts as "travelled to". A little below the
   middle, so a stop lights as you arrive at it rather than once it is leaving
   — the rail is reporting on where you are, and where you are is the middle of
   the screen, not the top of it. */
const LEAD = 0.62;

/* Entrance for a row's words. Deliberately not `revealItem`, which the rest of
   the page uses and which rises 72px: these rows are 48px apart, so a 72px
   rise would have each one arriving through its neighbour. It also cannot go
   on the row itself — the marker is welded to the rail and animating the row
   would walk it off the line — so only the text column moves, and it comes in
   *from the rail* rather than from below. Same curve and roughly the same
   duration as everything else, which is the part that actually has to match. */
const words = {
  hidden: { opacity: 0, x: -16 },
  shown: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export function ProcessSection() {
  const reduceMotion = useReducedMotion();
  const roadRef = useRef<HTMLDivElement>(null);

  /* How much of the road is behind you. Spring-smoothed because scroll arrives
     in jumps and a rail that steps down the page in chunks looks like a
     progress bar for a download rather than a line being drawn. */
  const travelled = useTravelProgress(roadRef, { lead: LEAD });
  const smooth = useSpring(travelled, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  /* Clipped, not scaled. `scaleY` on a gradient squashes the whole ramp into
     however much is showing, so at 10% you would see the entire cyan-to-lime
     sweep crammed into a 40px stub. An inset clip leaves the gradient where it
     is and uncovers it downwards, which is what a road being travelled looks
     like. */
  const clip = useTransform(
    smooth,
    (v) => `inset(0 0 ${((1 - v) * 100).toFixed(2)}% 0)`,
  );

  return (
    <section id="process" className={`${GUTTER} py-24 sm:py-28`}>
      <Reveal>
        <header className="mb-14 sm:mb-20">
          <p className="eyebrow mb-4">03 — Process</p>
          <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-medium tracking-[-0.02em]">
            How the work gets made
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-haze-300 text-pretty">
            Six stops between a first conversation and something ready to ship.
          </p>
        </header>
      </Reveal>

      {/* ------------------------------------------------------------
          The road and the list are siblings under one positioned wrapper,
          rather than the road living inside the `ol`. An ordered list may
          only contain list items, and the rail, its fill and the terminus
          are none of those — putting them in would be invalid markup that
          happens to render, and it would also hand a screen reader three
          empty rows in a list of six steps.

          The wrapper's height is the list's height, which is what the rail
          needs to span and what `useTravelProgress` measures.
      ------------------------------------------------------------- */}
      <div
        ref={roadRef}
        className="relative [--rail:1rem] sm:[--rail:1.375rem]"
      >
        <div aria-hidden className={`${RAIL} bg-white/10`} />

        {reduceMotion ? (
          /* Drawn, not drawing. The road still reads as a road; it simply
             isn't animated. */
          <div
            aria-hidden
            className={`${RAIL} bg-gradient-to-b from-neon-cyan via-neon-violet to-neon-lime opacity-60`}
          />
        ) : (
          <motion.div
            aria-hidden
            style={{ clipPath: clip }}
            className={`${RAIL} bg-gradient-to-b from-neon-cyan via-neon-violet to-neon-lime`}
          />
        )}

        <ol>
          {processSteps.map((step, i) => (
            <Stop
              key={step.index}
              step={step}
              last={i === processSteps.length - 1}
            />
          ))}
        </ol>

        {/* The end of the road. Without it the rail stops in mid-air at the
            bottom of the last paragraph, which reads as the section being cut
            off rather than as having arrived somewhere. */}
        <span
          aria-hidden
          className="absolute bottom-0 left-[var(--rail)] size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-neon-lime shadow-[0_0_14px_2px_var(--color-neon-lime)]"
        />
      </div>
    </section>
  );
}

function Stop({ step, last }: { step: ProcessStep; last: boolean }) {
  const reduceMotion = useReducedMotion();

  /* `useRevealed` rather than a figure derived from the step's index. The rows
     are not the same height — the bodies run from one line to three — so
     "stop 4 of 6 is two thirds down the rail" is wrong by a growing margin as
     the copy changes. Observing each row answers the question that is actually
     being asked, and it keeps answering it correctly if someone rewrites a
     paragraph. It also resets going back up the page, like every other reveal
     on the site. */
  const [ref, reached] = useRevealed<HTMLLIElement>();

  return (
    <li
      ref={ref}
      data-reached={reached}
      /* The marker's column is exactly `--rail * 2` wide, so the marker fills
         it and its centre lands on the line. Everything else is the text. */
      className={`group relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[2.75rem_minmax(0,1fr)] sm:gap-x-7 ${
        last ? "" : "pb-12 sm:pb-16"
      }`}
    >
      {/* ------------------------------------------------------------
          The stop. `bg-ink-900` is load-bearing and not decoration: the rail
          runs behind this, and without an opaque fill the line would draw
          straight through the number.

          `z-10` for the same reason from the other side — the rail's lit fill
          is painted after the track and would otherwise sit on top.
      ------------------------------------------------------------- */}
      <span
        className="relative z-10 flex size-8 items-center justify-center rounded-full border border-white/12 bg-ink-900 font-mono text-[0.625rem] text-haze-500 transition-colors duration-700 group-data-[reached=true]:border-neon-cyan/50 group-data-[reached=true]:text-neon-cyan sm:size-11 sm:text-xs"
      >
        {step.index}
      </span>

      <motion.div
        initial={reduceMotion ? undefined : "hidden"}
        animate={reduceMotion ? undefined : reached ? "shown" : "hidden"}
        variants={reduceMotion ? undefined : words}
        /* ----------------------------------------------------------
            Two columns from `lg`, one below it, and the breakpoint is the
            reason rather than the symptom: on a 1088px measure a single
            column would set these bodies 110 characters wide, which is
            roughly twice a comfortable line. Splitting the title away from
            the body uses the width instead of letting the text sprawl into
            it, and `max-w-[62ch]` catches whatever is left.

            Stacked below `lg` because a 20rem title column and a body column
            side by side on a tablet gives you two narrow ones.
        ----------------------------------------------------------- */
        className="min-w-0 pt-0.5 sm:pt-2 lg:grid lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-x-12"
      >
        <h3 className="flex items-start gap-3 text-lg leading-snug font-medium tracking-[-0.01em] text-haze-100 sm:text-xl">
          <span aria-hidden className="shrink-0 text-base sm:text-lg">
            {step.emoji}
          </span>
          {step.title}
        </h3>

        <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-haze-300 text-pretty lg:mt-0">
          {step.body}
        </p>
      </motion.div>
    </li>
  );
}
