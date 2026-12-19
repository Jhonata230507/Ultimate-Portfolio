"use client";

import { useMotionValue, type MotionValue } from "motion/react";
import { useEffect, type RefObject } from "react";

type Options = {
  /**
   * Set when the element holds a `sticky` child. A sticky child stays put for
   * (element height - one viewport), so that — not the full height — is the
   * distance the effect has to spread across.
   */
  pinned?: boolean;
  enabled?: boolean;
  /**
   * Where on the screen the element is measured against, as a fraction of the
   * viewport's height. 0 is the top, which is the default and the original
   * behaviour: progress starts the moment the element's top edge leaves.
   *
   * Anything above 0 moves the line down the screen, which is what a progress
   * indicator wants — a rail that only begins to fill once its first stop has
   * already scrolled off the top is reporting on something you can no longer
   * see.
   */
  lead?: number;
};

/**
 * How far an element has travelled past the top of the viewport, 0 → 1.
 *
 * Measured off the element's own rect on every frame rather than with
 * `useScroll({ target })`. That hook resolves the target's geometry once and
 * refreshes it on resize, which is not enough for sections whose height is set
 * from measured content or flipped at hydration: a stale range leaves progress
 * short of 1 and the effect never completes. `-top / distance` is the ratio by
 * definition, whatever the element currently measures.
 */
export function useTravelProgress(
  ref: RefObject<HTMLElement | null>,
  { pinned = false, enabled = true, lead = 0 }: Options = {},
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
      const { top, height } = el.getBoundingClientRect();
      const distance = pinned ? height - window.innerHeight : height;
      /* `lead` of 0 leaves this as `-top / distance`, unchanged. */
      const passed = window.innerHeight * lead - top;
      progress.set(
        distance > 0 ? Math.min(1, Math.max(0, passed / distance)) : 0,
      );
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
  }, [ref, enabled, pinned, lead, progress]);

  return progress;
}
