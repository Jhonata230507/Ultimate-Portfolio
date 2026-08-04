"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * The page's entrance: a short rise out of nothing, on the same curve as
 * everything else that moves here.
 *
 * It lives in one place for the same reason the gutter does — a site where
 * each section fades in over a slightly different duration reads as
 * unfinished, and that drift is invisible while you're building one section
 * at a time.
 */
const DURATION = 0.75;
const EASE = [0.16, 1, 0.3, 1] as const;

/* `amount` rather than a bottom-only `margin`: a fraction of the element being
   visible is a condition that reads the same whichever edge it enters from,
   where an asymmetric margin fires late coming down and early going up. And no
   `once`, so it can play again. */
export const REVEAL_VIEWPORT = { amount: 0.2 } as const;

export const revealItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  shown: { opacity: 1, y: 0, transition: { duration: DURATION, ease: EASE } },
};

/**
 * Observes an element and reports whether it currently qualifies as in view.
 *
 * This is deliberately not `whileInView`. That prop only *sets* a target while
 * the condition holds and leans on motion's gesture fallback to get back —
 * which is enough to play the entrance on the way down and not enough to play
 * it again on the way up. Reading the boolean and driving `animate` from it
 * makes both directions the same code path: in view means shown, out of view
 * means hidden, every time it changes.
 */
export function useRevealed<T extends Element>() {
  const ref = useRef<T>(null);
  return [ref, useInView(ref, REVEAL_VIEWPORT)] as const;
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
      transition={{ duration: DURATION, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
