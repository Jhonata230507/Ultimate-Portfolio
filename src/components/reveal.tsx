"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { useRef, useState, type ReactNode, type RefObject } from "react";

/**
 * The page's entrance: a short rise out of nothing, on the same curve as
 * everything else that moves here.
 *
 * It lives in one place for the same reason the gutter does — a site where
 * each section fades in over a slightly different duration reads as
 * unfinished, and that drift is invisible while you're building one section
 * at a time.
 */
const DURATION = 0.9;
const EASE = [0.16, 1, 0.3, 1] as const;

/* How far the element travels, and how far down it starts.

   This was 20px, which is not an entrance — at that distance the movement is
   over before the eye has found it, and all you register is a faint fade.
   The rise has to be a real distance to read as one: far enough that the
   element is visibly arriving from somewhere, short enough that the page
   doesn't feel like it's assembling itself. 72px is roughly two lines of body
   copy, which is the smallest travel that still reads as deliberate.

   The scale goes with it. Movement alone is ambiguous — it could be the page
   scrolling — but something growing into place can only be the element's own
   entrance, and the two together are what make it unmistakable. */
const RISE = 72;
const SCALE = 0.94;

/* When the entrance fires: a fifth of the element on screen. `amount` rather
   than a bottom-only `margin`, so the condition reads the same whichever edge
   it enters from, where an asymmetric margin fires late coming down and early
   going up. */
const REVEAL_VIEWPORT = { amount: 0.2 } as const;

/* When it resets: only once *no* pixel of the element is left on screen. The
   two thresholds are deliberately different — see `useRevealState`. */
const RESET_VIEWPORT = { amount: "some" } as const;

export const revealItem: Variants = {
  /* Instant, and no delay. This is a reset, not an exit: it only ever runs
     with the element off screen, so there is nothing to animate — and any
     duration here would be the element visibly un-revealing itself. The
     `delay` an entrance carries must not be inherited by it either, or a
     staggered group would un-stagger itself on the way out. */
  hidden: {
    opacity: 0,
    y: RISE,
    scale: SCALE,
    transition: { duration: 0 },
  },

  /* A *dynamic* variant, so the delay can come from `custom`. It can't come
     from the `transition` prop: a transition declared inside a variant
     outranks that prop, so every `delay` passed to `Reveal` was being
     silently dropped. Defaulted, because the rows in Process use this variant
     with no `custom` of their own — their offsets come from the list's
     `staggerChildren` instead. */
  shown: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: DURATION, ease: EASE, delay },
  }),
};

/**
 * Whether an element should currently be showing.
 *
 * This is deliberately not `whileInView`. That prop only *sets* a target while
 * the condition holds and leans on motion's gesture fallback to get back —
 * which is enough to play the entrance on the way down and not enough to play
 * it again on the way up. Reading a boolean and driving `animate` from it
 * makes both directions the same code path.
 *
 * The two observers are the point. One threshold for both jobs is what made
 * the reveal flicker: with a single 20% test the element flipped back to
 * hidden while four-fifths of it was still in front of you, so scrolling past
 * a section played its entrance *backwards* on screen. Coming in is a
 * generous test — a fifth is enough to start. Going out is the strictest one
 * there is: hold `shown` until the element is entirely gone, then reset
 * instantly, unwatched. The entrance is the only thing anyone ever sees, and
 * it still plays again every time you come back to it.
 */
export function useRevealState(ref: RefObject<Element | null>) {
  const entered = useInView(ref, REVEAL_VIEWPORT);
  const onScreen = useInView(ref, RESET_VIEWPORT);

  const [revealed, setRevealed] = useState(false);

  /* Adjusted during render rather than in an effect, so the value is right on
     the first paint that can see it — an effect would let a frame through
     with the element in the wrong state. Both branches are guarded on an
     actual change, and `entered` implies `onScreen`, so they can't trade. */
  if (entered && !revealed) setRevealed(true);
  else if (!onScreen && revealed) setRevealed(false);

  return revealed;
}

/** `useRevealState` plus the ref it observes, for callers that need no other
    hold on the element. */
export function useRevealed<T extends Element>() {
  const ref = useRef<T>(null);
  return [ref, useRevealState(ref)] as const;
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  const [ref, revealed] = useRevealed<HTMLDivElement>();

  /* No transform, no fade — but still the same element, so the layout can't
     shift between the two branches. */
  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={revealed ? "shown" : "hidden"}
      variants={revealItem}
      /* Feeds the dynamic `shown` variant. */
      custom={delay}
    >
      {children}
    </motion.div>
  );
}
