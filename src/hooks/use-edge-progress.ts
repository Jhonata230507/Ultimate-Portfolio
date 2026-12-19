"use client";

import { useMotionValue, type MotionValue } from "motion/react";
import { useEffect, type RefObject } from "react";

type Edge = "top" | "bottom";

type Options = {
  /** Which of the element's horizontal edges to watch. */
  edge?: Edge;
  enabled?: boolean;
};

/**
 * How far one of an element's horizontal edges has climbed the viewport,
 * 0 → 1: 0 with the edge resting on the bottom of the screen, 1 with it level
 * with the top.
 *
 * This is an element arriving, in its own terms: it needs no reference to
 * whatever it is arriving over, which is what lets About's content be the
 * near layer of the hand-off out of the hero without About becoming a client
 * component or taking a ref from it.
 *
 * The far layer uses `useTravelProgress` instead, and deliberately. That one
 * measures against the element's own height; this one against the viewport.
 * For a section that leaves, its own height is the only distance that is
 * reliably 0 at rest — the hero is 72svh on a phone, so its foot never sits
 * on the bottom of the screen. For a section that arrives, the viewport is
 * the right distance, because the arrival genuinely is further along at rest
 * when there is already some of it showing.
 *
 * Measured off the live rect every frame for the same reason
 * `useTravelProgress` is — see that hook. `useScroll` resolves its target's
 * geometry once, and these heights are `svh` values that move when a mobile
 * browser's chrome slides away.
 */
export function useEdgeProgress(
  ref: RefObject<HTMLElement | null>,
  { edge = "top", enabled = true }: Options = {},
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) {
      progress.set(0);
      return;
    }

    let frame = 0;
    const read = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const line = edge === "top" ? rect.top : rect.bottom;
      const vh = window.innerHeight;
      /* `(vh - line) / vh`: 0 when the edge is at `vh`, 1 when it reaches 0.
         Clamped, so the value parks at each end instead of running off into
         the sections either side of the hand-off. */
      progress.set(vh > 0 ? Math.min(1, Math.max(0, (vh - line) / vh)) : 0);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref, edge, enabled, progress]);

  return progress;
}
