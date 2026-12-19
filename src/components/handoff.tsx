"use client";

import { motion, useReducedMotion, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

import { useEdgeProgress } from "@/hooks/use-edge-progress";

/* How far the block hangs below its resting place when it first appears, and
   how much of the hand-off it spends catching up.

   72px, the same travel `Reveal` uses — the two are doing related work and a
   near-miss between them would read as a wobble. It settles at 0.85 rather
   than 1 so the block is locked in place for the last stretch: content that
   is still creeping while you have started reading it is the thing that makes
   parallax feel cheap. */
const LIFT = 72;
const SETTLE = 0.85;

/**
 * The near layer of the hero → About hand-off.
 *
 * The room behind it falls back as the page scrolls (see `Hero`); this moves
 * the other way, covering a little more ground than the scroll does, so it
 * arrives *out* of the screen rather than merely onto it. Two layers, two
 * rates, and the gap between them is the whole effect — neither half reads as
 * anything on its own.
 *
 * It's a wrapper rather than a prop on the section because About is a Server
 * Component and worth keeping that way; this is the same bargain `Reveal`
 * makes, for the same reason.
 *
 * The window is this block's own top edge climbing the viewport, which starts
 * a little after the section's does — the section's top padding is above it.
 * That's deliberate: the lift belongs to the content, and tying it to the
 * padding would have it finish while the first line was still below the fold.
 *
 * `Reveal` still runs inside, and the two don't fight: this translates the
 * whole block as one body, where `Reveal` fades its blocks in one at a time.
 * Depth, then arrival.
 */
export function HandoffLift({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const progress = useEdgeProgress(ref, {
    edge: "top",
    enabled: !reduceMotion,
  });

  const y = useTransform(progress, [0, SETTLE], [LIFT, 0], { clamp: true });

  /* Same element either way, so nothing about the layout depends on which
     branch runs. */
  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}
