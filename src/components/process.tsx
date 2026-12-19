"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useCallback, useRef, useState } from "react";

import { Reveal, useRevealed } from "@/components/reveal";
import { useMediaQuery } from "@/hooks/use-media-query";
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

/* The same line, written the way an IntersectionObserver wants it: a root box
   cropped to the top `LEAD` of the viewport, so a marker counts as reached
   once it crosses into it.

   It has to be `1 - LEAD` and there is no way to compute it here — motion
   types this as a template literal, so it must be written out. If LEAD moves,
   move this with it.

   Deliberately a half-viewport rather than a thin band around the line. A band
   is only intersected while something is inside it, and an
   IntersectionObserver samples at frame boundaries: a flick on a phone can
   carry a 32px marker clean across a 28px band between two frames, and the
   observer would report "outside" on both sides and never fire. A box with
   one open end can't be jumped — whatever the speed, the marker ends up
   either inside it or not. */
const REACH_MARGIN = "0px 0px -38% 0px";

/* ------------------------------------------------------------------
   When the card exists.

   Hover *and* a fine pointer, as before — a coarse pointer has no hover state
   at all, so the card would never appear and the copy behind it would be
   unreachable.

   The width clause is new, and it is the one that was missing. `hover: hover`
   is true of any desktop, including one with a 700px-wide window, and the
   card is a fixed 21rem: in that window it lands squarely on the titles it is
   supposed to be describing. Below `lg` the bodies are simply set in the rows
   instead, which is also what every phone and tablet gets.

   False on the server and on the first client render, which is the safe way
   round: the version that renders without JS is the readable one.
------------------------------------------------------------------- */
const HOVER_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";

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
  const canHover = useMediaQuery(HOVER_QUERY);

  const roadRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  /* ------------------------------------------------------------------
     How much of the road is behind you.

     Read straight, with no spring on it. There was one, for "scroll arrives
     in jumps" — but it doesn't: the value underneath is recomputed from the
     element's own rect once per frame, so it is already as smooth as the
     scroll position is. All the spring added was latency, and at stiffness
     140 with damping 28 that was about 0.29s of it.

     On a desktop wheel you could just about get away with that. A flick on a
     phone covers a viewport and a half in roughly the same time, so the fill
     spent the whole gesture somewhere the page no longer was — which is
     exactly what it looked like.
  ------------------------------------------------------------------- */
  const travelled = useTravelProgress(roadRef, { lead: LEAD });

  /* Clipped, not scaled. `scaleY` on a gradient squashes the whole ramp into
     however much is showing, so at 10% you would see the entire cyan-to-lime
     sweep crammed into a 40px stub. An inset clip leaves the gradient where it
     is and uncovers it downwards, which is what a road being travelled looks
     like. */
  const clip = useTransform(
    travelled,
    (v) => `inset(0 0 ${((1 - v) * 100).toFixed(2)}% 0)`,
  );

  /* ------------------------------------------------------------------
     The card's vertical position, and the lean it carries while moving.

     The tilt comes from the card's own speed, so it leans into the move and
     settles back to a resting angle. A constant rotation would read as a
     sticker; this reads as something with weight being carried.
  ------------------------------------------------------------------- */
  const y = useMotionValue(0);
  const ySmooth = useSpring(y, { stiffness: 320, damping: 34, restDelta: 0.5 });
  const speed = useVelocity(ySmooth);
  const tilt = useTransform(speed, [-1800, 0, 1800], [-1, -7, -13]);
  const rotate = useSpring(tilt, { stiffness: 180, damping: 24 });

  /* Placement is resolved here rather than by translating percentages, because
     the card has to be clamped: centred on the pointer it would hang off the
     top and bottom of the road on the first and last stops. Needs the card's
     real height, hence the measurement at call time. */
  const place = useCallback(
    (clientY: number) => {
      const road = roadRef.current;
      if (!road) return;
      const rect = road.getBoundingClientRect();
      const height = cardRef.current?.offsetHeight ?? 0;
      const centred = clientY - rect.top - height / 2;
      y.set(Math.min(Math.max(centred, 0), Math.max(0, rect.height - height)));
    },
    [y],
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
          {canHover && (
            <p className="mt-5 font-mono text-xs tracking-[0.18em] text-haze-500 uppercase">
              Hover a step
            </p>
          )}
        </header>
      </Reveal>

      {/* ------------------------------------------------------------
          The road, the list and the card are siblings under one positioned
          wrapper, rather than the road living inside the `ol`. An ordered
          list may only contain list items, and the rail, its fill, the
          terminus and the card are none of those — putting them in would be
          invalid markup that happens to render, and it would also hand a
          screen reader four empty rows in a list of six steps.

          The wrapper's height is the list's height, which is what the rail
          needs to span, what `useTravelProgress` measures, and what the card
          is clamped inside.
      ------------------------------------------------------------- */}
      <div
        ref={roadRef}
        className="relative [--rail:1rem] sm:[--rail:1.375rem]"
        onMouseMove={canHover ? (e) => place(e.clientY) : undefined}
        onMouseLeave={canHover ? () => setActive(null) : undefined}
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
              hoverMode={canHover}
              active={active === i}
              onEnter={canHover ? () => setActive(i) : undefined}
              onLand={
                canHover
                  ? (rect) => {
                      place(rect.top + rect.height / 2);
                      setActive(i);
                    }
                  : undefined
              }
              onLeave={canHover ? () => setActive(null) : undefined}
            />
          ))}
        </ol>

        {/* The end of the road. Without it the rail stops in mid-air at the
            bottom of the last row, which reads as the section being cut off
            rather than as having arrived somewhere. */}
        <span
          aria-hidden
          className="absolute bottom-0 left-[var(--rail)] size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-neon-lime shadow-[0_0_14px_2px_var(--color-neon-lime)]"
        />

        {canHover && (
          <motion.div
            ref={cardRef}
            aria-hidden
            initial={false}
            animate={
              active !== null
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.94 }
            }
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            style={{ y: ySmooth, rotate }}
            /* Inverted, not another dark panel. Two near-blacks a few percent
               apart is no contrast at all once the shadow is doing the
               separating; a pale surface reads as a card physically laid on
               the page. The border goes with it — `white/12` is invisible on
               a light fill — so the edge comes from the shadow instead. */
            className="pointer-events-none absolute top-0 right-0 z-20 w-[21rem] rounded-2xl bg-haze-100 p-6 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.85)] ring-1 ring-black/10"
          >
            {active !== null && <CardBody step={processSteps[active]} />}
          </motion.div>
        )}
      </div>
    </section>
  );
}

function Stop({
  step,
  last,
  hoverMode,
  active,
  onEnter,
  onLand,
  onLeave,
}: {
  step: ProcessStep;
  last: boolean;
  hoverMode: boolean;
  active: boolean;
  onEnter?: () => void;
  /** Keyboard arrival: there is no cursor, so the card is placed against the
      row's own box instead. */
  onLand?: (rect: DOMRect) => void;
  onLeave?: () => void;
}) {
  const reduceMotion = useReducedMotion();

  /* ------------------------------------------------------------------
     Two observers, because there are two different questions and they had
     been sharing one answer.

     `revealed` is "has this row arrived" — the ordinary site-wide test, a
     fifth of the row showing, which puts the words on screen as they come up
     from the bottom. Right for text.

     `reached` is "has the road got here yet", and it was wrong. It used the
     same test, so a marker lit as its row appeared at the foot of the screen
     while the fill was still 250px of scroll away from it — the line and the
     lights disagreed by most of a viewport, and the taller the rows the worse
     it read. Mobile rows carry their bodies, so mobile rows are the tall ones.

     Now it watches the *marker*, against the same line the fill is measured
     to. They cannot disagree: both are answering "is this dot above
     `LEAD`".
  ------------------------------------------------------------------- */
  const [ref, revealed] = useRevealed<HTMLLIElement>();
  const markerRef = useRef<HTMLSpanElement>(null);
  const reached = useInView(markerRef, { margin: REACH_MARGIN });

  return (
    <li
      ref={ref}
      data-reached={reached}
      data-active={active}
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

          Two states, and they stack rather than compete. `reached` is where
          the road has got to; `active` is what the pointer is on and snaps,
          because a hover that eases in feels broken.

          `reached` was a 700ms fade, which put the same lag back in CSS that
          the spring had just been taken out for: the dot is keyed to the
          exact line the fill is measured to, so a slow fade has it lighting
          most of a second after the line arrives. 300ms is soft enough to
          read as lighting rather than switching, and short enough to be the
          same event. Pointing at a stop you have not scrolled to yet still
          lights it, which is correct — you are looking at it.
      ------------------------------------------------------------- */}
      <span
        ref={markerRef}
        className="relative z-10 flex size-8 items-center justify-center rounded-full border border-white/12 bg-ink-900 font-mono text-[0.625rem] text-haze-500 transition-colors duration-300 group-data-[reached=true]:border-neon-cyan/50 group-data-[reached=true]:text-neon-cyan group-data-[active=true]:border-neon-cyan group-data-[active=true]:bg-neon-cyan/10 group-data-[active=true]:text-neon-cyan group-data-[active=true]:duration-150 sm:size-11 sm:text-xs"
      >
        {step.index}
      </span>

      <motion.div
        initial={reduceMotion ? undefined : "hidden"}
        animate={reduceMotion ? undefined : revealed ? "shown" : "hidden"}
        variants={reduceMotion ? undefined : words}
        className="min-w-0"
      >
        <div
          /* Focusable so the steps can be walked without a pointer. Only when
             there is a card to walk *to* — a plain row with its copy already
             set below it is not a control and should not be a tab stop. */
          tabIndex={hoverMode ? 0 : undefined}
          onMouseEnter={onEnter}
          onFocus={
            onLand
              ? (e) => onLand(e.currentTarget.getBoundingClientRect())
              : undefined
          }
          onBlur={onLeave}
          /* ----------------------------------------------------------
              Two columns when the body is set in the row, one when the card
              has it. The breakpoint is the reason rather than the symptom:
              on a 1088px measure a single column would set these bodies 110
              characters wide, roughly twice a comfortable line. Splitting the
              title away from the body uses the width instead of letting the
              text sprawl into it.

              With the card on, there is no body to place and the right half
              of the measure is where the card lands, so the row is just its
              title.
          ----------------------------------------------------------- */
          className={`pt-0.5 outline-none focus-visible:ring-1 focus-visible:ring-neon-cyan/60 focus-visible:ring-offset-4 focus-visible:ring-offset-ink-900 sm:pt-2 ${
            hoverMode
              ? ""
              : "lg:grid lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-x-12"
          }`}
        >
          <h3 className="flex items-start gap-3 text-lg leading-snug font-medium tracking-[-0.01em] text-haze-300 transition-colors duration-300 group-data-[active=true]:text-haze-100 sm:text-xl">
            <span aria-hidden className="shrink-0 text-base sm:text-lg">
              {step.emoji}
            </span>
            {step.title}
          </h3>

          {/* The body is in the row either way. Set in place when there's no
              card to carry it; carried for assistive tech when there is,
              since the card itself is `aria-hidden` decoration once the text
              is already here. */}
          <p
            className={
              hoverMode
                ? "sr-only"
                : "mt-2.5 max-w-[62ch] text-sm leading-relaxed text-haze-300 text-pretty lg:mt-0"
            }
          >
            {step.body}
          </p>
        </div>
      </motion.div>
    </li>
  );
}

function CardBody({ step }: { step: ProcessStep }) {
  return (
    <>
      {/* Type inverts with the surface. The palette's greys are all tuned for
          a dark page, so `neon-cyan` and `haze-300` would both sit far too
          light on this fill — the ink shades are what carry contrast here. */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <span className="text-2xl">{step.emoji}</span>
        <span className="font-mono text-[0.625rem] tracking-[0.24em] text-ink-500/70 uppercase">
          {step.index} / {processSteps.length.toString().padStart(2, "0")}
        </span>
      </div>
      <p className="mb-3 text-base font-medium text-ink-900">{step.title}</p>
      <p className="text-sm leading-relaxed text-ink-500 text-pretty">
        {step.body}
      </p>
    </>
  );
}
