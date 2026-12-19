"use client";

import Image from "next/image";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "@/components/reveal";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useTravelProgress } from "@/hooks/use-travel-progress";
import { GUTTER } from "@/lib/layout";
import { projects, type Project } from "@/lib/site";

/* Stand-ins for the covers. Flat fills, not gradients: a gradient fades out
   towards the edges of the frame, which is exactly where you need to see it to
   judge how big the thing you're designing actually is. */
const tints = {
  cyan: { panel: "bg-[#0f5566]", ink: "text-neon-cyan" },
  amber: { panel: "bg-[#654013]", ink: "text-neon-amber" },
  lime: { panel: "bg-[#1a6a32]", ink: "text-neon-lime" },
} as const;

export function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null);

  /* ------------------------------------------------------------------
     Whether the pinned stack is viable at all.

     Two conditions, and the second is about height rather than taste. The
     pin spends a whole viewport on one card: a heading, a title block, and
     whatever is left becomes the cover. On a phone held sideways there is
     nothing left — 320px of viewport against ~300 of chrome, padding,
     heading and title — and `flex-1` with `min-h-0` does exactly what it is
     told and collapses the cover to nothing. A scroll-jacked section that
     shows no covers is worse than a plain list of them.

     `min-height`, not a width breakpoint: a landscape phone is wide, and no
     width query tells it apart from a small laptop. 560px is the shortest
     viewport that still leaves the cover a useful share of itself.

     Both default to false before hydration, which is the right way round —
     the fallback is the plain list, and the plain list is the content.
  ------------------------------------------------------------------- */
  const allowsMotion = useMediaQuery("(prefers-reduced-motion: no-preference)");
  const tallEnough = useMediaQuery("(min-height: 560px)");
  const canPin = allowsMotion && tallEnough;

  const progress = useTravelProgress(sectionRef, {
    pinned: true,
    enabled: canPin,
  });

  /* Progress rescaled into card indices: 0 is the first card, 1 is the second,
     and so on. Everything below is written against this, so each card can ask
     the same question — "how far away is my turn?" — regardless of how many
     there are. */
  const steps = Math.max(1, projects.length - 1);
  const position = useTransform(progress, [0, 1], [0, steps]);
  /* Scroll arrives in discrete jumps; a spring on the shared value means one
     source of smoothing for every card, rather than three that could drift. */
  const cursor = useSpring(position, {
    stiffness: 130,
    damping: 24,
    restDelta: 0.002,
  });

  if (!canPin) {
    /* No pin — reduced motion, or a viewport too short for it to mean
       anything. Every project laid out in sequence, which is the whole
       content without the choreography. */
    return (
      <section id="work" className={`${GUTTER} py-24 sm:py-28`}>
        <Reveal>
          <Header />
        </Reveal>
        <ol className="mt-14 flex flex-col gap-16">
          {projects.map((project) => (
            <li key={project.id}>
              <Reveal>
                <Card project={project} />
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative w-full"
      /* One viewport for the pin, plus a step per handover. The step is a token
         so it can shorten at the breakpoint; the count comes from the data, so
         a fourth project lengthens the section on its own. */
      style={{ height: `calc(100svh + ${steps} * var(--work-step))` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* ------------------------------------------------------------
            Padding is deliberately lopsided, where it used to be `py-24`.

            The top is load-bearing: this panel is stuck to the top of the
            viewport and the bar floats over it, so the eyebrow needs ~76px
            of clearance before it is underneath the wordmark. 96px gives it
            that with 20 to spare.

            The bottom was paying the same price for nothing. There is no bar
            down there and nothing below this panel — it is a full screen of
            its own — so the 96px was dead space, and on a phone the two ends
            together were spending 30% of a 637px viewport on padding while
            the cover, which is the only thing anyone came here to look at,
            took what was left. The cover is `flex-1`, so every pixel taken
            off the bottom goes straight into it.
        ------------------------------------------------------------- */}
        <div
          className={`${GUTTER} flex h-full flex-col gap-8 pt-24 pb-10 sm:gap-10 sm:pt-28 sm:pb-14`}
        >
          <Reveal>
            <Header />
          </Reveal>

          {/* ------------------------------------------------------------
              The stack. A single grid cell with every card in it, rather
              than absolute positioning — the cell keeps the height of the
              tallest card, so the box can't collapse and nothing needs to be
              measured. `flex-1` with `min-h-0` lets it take whatever height
              the viewport has left after the heading, which is what keeps the
              card inside one screen at any window size.

              The entrance goes on this wrapper, never on the cards: they're
              already driven by motion values for x, scale and opacity, and an
              `animate` on the same properties would be fighting the scroll for
              control of them. A separate element composes instead of colliding.
          ------------------------------------------------------------- */}
          <Reveal
            className="grid min-h-0 flex-1 overflow-hidden"
            delay={0.12}
          >
            {projects.map((project, i) => (
              <Card
                key={project.id}
                project={project}
                cursor={cursor}
                index={i}
              />
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Header() {
  return (
    <header>
      <p className="eyebrow mb-4">02 — Work</p>
      <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-medium tracking-[-0.02em]">
        Selected work
      </h2>
    </header>
  );
}

function Card({
  project,
  cursor,
  index = 0,
}: {
  project: Project;
  cursor?: MotionValue<number>;
  index?: number;
}) {
  /* Declared unconditionally, then ignored when there's no cursor: a hook
     behind `??` would only run on some renders. */
  const still = useMotionValue(0);
  const c = cursor ?? still;
  const tint = tints[project.tint];

  /* Two independent jobs, both derived from where the cursor is relative to
     this card's own turn.

     Arriving: 0 while the cursor is still on the previous card, 1 once it has
     landed on this one. Drives the slide in from the right. Card 0 clamps to 1
     forever, so it starts on screen rather than sliding in from nowhere.

     Leaving: 0 while this card is current, 1 once the next has fully arrived.
     The card doesn't move — it settles back and dims, so the incoming card
     covers something that is visibly receding rather than something inert. */
  const arriving = useTransform(c, (v) =>
    Math.min(1, Math.max(0, v - (index - 1))),
  );
  const leaving = useTransform(c, (v) => Math.min(1, Math.max(0, v - index)));

  const x = useTransform(arriving, [0, 1], ["104%", "0%"]);
  const scale = useTransform(leaving, [0, 1], [1, 0.94]);
  const opacity = useTransform(leaving, [0, 1], [1, 0.35]);

  /* ------------------------------------------------------------------
     Depth, on top of the slide.

     The cover counters the card's own movement instead of riding it: while
     the frame travels, the image inside it lags and then catches up, and
     keeps drifting once the card starts to leave. Two planes moving at
     different rates is what stops the card reading as one flat sheet.

     The zoom is what makes the lag legal. A translate is a share of the
     frame's width, so the image has to be oversized by at least twice the
     furthest offset or its trailing edge pulls into view. Worst case here is
     8% against 11% of overhang, and the pairs are safe at every point in
     between — `leaving` can only leave zero while `arriving` is short of 1,
     so the extremes never combine.
  ------------------------------------------------------------------- */
  const coverX = useTransform<number, string>(
    [arriving, leaving],
    ([a, l]) => `${(-8 * (1 - a) - 4 * l).toFixed(2)}%`,
  );
  const coverScale = useTransform<number, number>(
    [arriving, leaving],
    ([a, l]) => 1.22 - 0.1 * a + 0.04 * l,
  );

  /* And the title leads. It sits a little short of the card's own offset and
     resolves before the frame lands, so the words settle first and the cover
     arrives under them — rather than the whole card appearing at once. */
  const titleX = useTransform(arriving, [0, 1], ["-5%", "0%"]);
  const titleOpacity = useTransform(arriving, [0.18, 0.82], [0, 1]);

  /* Undoes the cover's zoom for the placeholder label, so it stays the one
     thing in the frame that neither drifts nor grows. */
  const labelScale = useTransform(coverScale, (s) => 1 / s);

  /* ------------------------------------------------------------------
     What the frame currently measures, reported into the placeholder.

     The cover is `flex-1`, so its height is whatever the viewport has left
     over — there is no fixed aspect ratio to design against, and any figure
     written into a README would be wrong at most window sizes. Better to have
     the placeholder say what it is.

     `offsetWidth/Height` rather than `getBoundingClientRect`: the card is
     under a `scale` transform while it recedes, and the rect would report the
     transformed size. These are layout numbers, which is what you'd export at.
  ------------------------------------------------------------------- */
  const frameRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || project.image) return;

    const measure = () =>
      setBox({ w: el.offsetWidth, h: el.offsetHeight });

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [project.image]);

  return (
    <motion.article
      /* Later cards paint over earlier ones, which is what lets an arriving
         card hide the one it replaces. */
      style={cursor ? { x, scale, opacity, zIndex: index } : undefined}
      className={
        cursor
          ? "col-start-1 row-start-1 flex min-h-0 flex-col"
          : "flex flex-col"
      }
    >
      {/* Title above the image. */}
      <motion.div
        style={cursor ? { x: titleX, opacity: titleOpacity } : undefined}
        className="mb-5"
      >
        <div className="flex items-baseline gap-3">
          <span className={`font-mono text-xs ${tint.ink}`}>
            {project.index}
          </span>
          <h3 className="text-xl font-medium text-haze-100 sm:text-2xl">
            {project.title}
          </h3>
        </div>
        <p className="mt-1.5 text-sm text-haze-500">{project.meta}</p>
      </motion.div>

      <div
        ref={frameRef}
        className={
          cursor
            ? "relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10"
            : /* Taller on a phone. 16:10 is a landscape ratio and a phone is
                 not a landscape screen: at 327px wide it left a 204px band
                 that read as a strip rather than as a cover. The pinned
                 version has no fixed ratio — it takes whatever the viewport
                 leaves — so this is the one place a number has to be chosen,
                 and it should not be the same number at both ends. */
              "relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 sm:aspect-[16/10]"
        }
      >
        <motion.div
          style={
            cursor
              ? { x: coverX, scale: coverScale, willChange: "transform" }
              : undefined
          }
          className="absolute inset-0"
        >
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover"
            />
          ) : (
            <div
              className={`flex size-full items-center justify-center ${tint.panel}`}
            >
              {/* Counter-scaled, so the readout is the one thing in the frame
                  that neither drifts nor grows with the parallax — otherwise
                  the numbers would be the wrong size while you read them. */}
              <motion.div
                style={cursor ? { scale: labelScale } : undefined}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span className="font-mono text-[0.625rem] tracking-[0.24em] text-white/60 uppercase">
                  {project.index} — cover pending
                </span>
                {box && (
                  <span className="font-mono text-sm text-white/90 tabular-nums">
                    {box.w} × {box.h}
                  </span>
                )}
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.article>
  );
}
