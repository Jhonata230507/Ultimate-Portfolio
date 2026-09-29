"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useCallback, useRef, useState } from "react";

import { Reveal, revealItem, useRevealState } from "@/components/reveal";
import { useMediaQuery } from "@/hooks/use-media-query";
import { GUTTER } from "@/lib/layout";
import { processSteps, type ProcessStep } from "@/lib/site";

export function ProcessSection() {
  /* The card is a hover affordance, so it only exists where hovering does.
     A coarse pointer has no hover state at all — the card would simply never
     appear and the copy would be unreachable — so those visitors get the same
     content laid out plainly instead. False on the server, which is the safe
     way round: the readable version is what renders without JS. */
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduceMotion = useReducedMotion();

  const listRef = useRef<HTMLOListElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const listRevealed = useRevealState(listRef);

  const y = useMotionValue(0);
  const ySmooth = useSpring(y, { stiffness: 320, damping: 34, restDelta: 0.5 });

  /* The tilt comes from the card's own vertical speed, so it leans into the
     move and settles back to a resting angle. A constant rotation would read
     as a sticker; this reads as something with weight being carried. */
  const speed = useVelocity(ySmooth);
  const tilt = useTransform(speed, [-1800, 0, 1800], [-1, -7, -13]);
  const rotate = useSpring(tilt, { stiffness: 180, damping: 24 });

  /* Placement is resolved here rather than by translating percentages,
     because the card has to be clamped: centred on the pointer it would hang
     off the top and bottom of the list on the first and last rows. Needs the
     card's real height, hence the measurement at call time. */
  const place = useCallback(
    (clientY: number) => {
      const list = listRef.current;
      if (!list) return;
      const rect = list.getBoundingClientRect();
      const height = cardRef.current?.offsetHeight ?? 0;
      const centred = clientY - rect.top - height / 2;
      y.set(Math.min(Math.max(centred, 0), Math.max(0, rect.height - height)));
    },
    [y],
  );

  return (
    <section id="process" className={`${GUTTER} py-24 sm:py-28`}>
      <Reveal>
        <header className="mb-12 sm:mb-16">
          <p className="eyebrow mb-4">03 — Process</p>
          <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-medium tracking-[-0.02em]">
            How the work gets made
          </h2>
          {canHover && (
            <p className="mt-4 font-mono text-xs tracking-[0.18em] text-haze-500 uppercase">
              Hover a step
            </p>
          )}
        </header>
      </Reveal>

      <div className="relative">
        {/* The rows come in one after another rather than as a block — six
            identical bars arriving at once would land as a single slab, and
            the sequence is the whole point of the section. Staggering is
            declared on the list and inherited, so the rows only have to say
            what they do, not when. */}
        <motion.ol
          ref={listRef}
          initial={reduceMotion ? undefined : "hidden"}
          /* Driven from the observed boolean rather than `whileInView`, so the
             rows re-stagger coming back up the page instead of only playing
             on the way down. Shares `Reveal`'s logic rather than testing the
             viewport itself, so the list resets off screen like everything
             else — on a bare 20% test these rows un-staggered in full view.
             Reuses the ref the pointer placement already needs. */
          animate={reduceMotion ? undefined : listRevealed ? "shown" : "hidden"}
          transition={{ staggerChildren: 0.11, delayChildren: 0.1 }}
          className="border-t border-white/10"
          onMouseMove={canHover ? (e) => place(e.clientY) : undefined}
          onMouseLeave={canHover ? () => setActive(null) : undefined}
        >
          {processSteps.map((step, i) => (
            <motion.li
              key={step.index}
              variants={reduceMotion ? undefined : revealItem}
              className="border-b border-white/10"
            >
              <div
                /* Focusable so the steps can be walked without a pointer; the
                   card is placed against the row's own box in that case,
                   there being no cursor to follow. */
                tabIndex={canHover ? 0 : undefined}
                onMouseEnter={canHover ? () => setActive(i) : undefined}
                onFocus={
                  canHover
                    ? (e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        place(r.top + r.height / 2);
                        setActive(i);
                      }
                    : undefined
                }
                onBlur={canHover ? () => setActive(null) : undefined}
                className="group flex flex-col gap-2 py-6 outline-none focus-visible:ring-1 focus-visible:ring-neon-cyan/60 focus-visible:ring-offset-4 focus-visible:ring-offset-ink-900 sm:py-7"
              >
                <div className="flex items-baseline gap-4 sm:gap-6">
                  <span className="font-mono text-xs text-haze-500 transition-colors duration-300 group-hover:text-neon-cyan">
                    {step.index}
                  </span>
                  <span aria-hidden className="text-lg sm:text-xl">
                    {step.emoji}
                  </span>
                  <h3 className="text-lg font-medium tracking-[-0.01em] text-haze-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-haze-100 sm:text-2xl">
                    {step.title}
                  </h3>
                </div>

                {/* The body sits in the row either way. Visible on its own
                    when there's no hover to trigger a card; carried for
                    assistive tech when there is, since the card itself is
                    decorative once the text is already here. */}
                <p
                  className={
                    canHover
                      ? "sr-only"
                      : "max-w-2xl pl-10 text-sm leading-relaxed text-haze-300 text-pretty sm:pl-14"
                  }
                >
                  {step.body}
                </p>
              </div>
            </motion.li>
          ))}
        </motion.ol>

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
            /* Inverted, not another dark panel. The card was `ink-700` on an
               `ink-900` page — two near-blacks a few percent apart, which is
               no contrast at all once the shadow is doing the separating. A
               pale surface reads as a card physically laid on the page, which
               is also the right note for a section sitting under a photograph
               of a desk. The border goes with it: `white/12` is invisible on
               a light fill, so the edge comes from the shadow instead. */
            className="pointer-events-none absolute top-0 right-0 z-20 w-[21rem] rounded-2xl bg-haze-100 p-6 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.85)] ring-1 ring-black/10"
          >
            {active !== null && <CardBody step={processSteps[active]} />}
          </motion.div>
        )}
      </div>
    </section>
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
