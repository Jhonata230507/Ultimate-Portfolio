"use client";

import { useEffect, useState } from "react";

/**
 * Returns the id of the section the reader is currently on.
 *
 * This used to be an IntersectionObserver ranking entries by
 * `intersectionRatio`, which quietly does not work for full-height sections.
 * That ratio is measured against the *target's* own box, so a section a
 * viewport tall inside a narrow root margin tops out around 0.25 and never
 * reaches most of the configured thresholds. Between crossings the observer is
 * silent, the cached ratios go stale, and the nav either lags a section behind
 * or highlights nothing at all.
 *
 * Position is the thing actually being asked about, so measure position: the
 * active section is whichever one covers a line a third of the way down the
 * viewport.
 *
 * Returns null when the reader is on no section at all — above the first one
 * while the hero is still up, and below the last one once the footer has taken
 * the screen. The footer is not a nav item, so nothing in the nav should claim
 * to be where you are.
 */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.34;

      let current: string | null = null;
      // Last section whose top has passed the line wins, so the nav still
      // resolves in the gaps between sections instead of blanking out.
      let closest = -Infinity;
      // ...but only *between* them. That fallback has no upper bound on its
      // own: once the line clears the final section it goes on naming it for
      // the rest of the page, which is why the nav still read "Process" from
      // inside the footer. Tracking whether every section is now above the
      // line is what closes it off — the run has an end, and past that end
      // the answer is nothing rather than the last thing seen.
      let past = true;

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;

        const { top, bottom } = el.getBoundingClientRect();

        // Before the branches, so the early exit below can't skip it — a
        // section covering the line is itself proof the run isn't over.
        if (bottom > line) past = false;

        if (top <= line && bottom > line) {
          current = id;
          break;
        }
        if (top <= line && top > closest) {
          current = id;
          closest = top;
        }
      }

      const next = past ? null : current;
      setActive((prev) => (prev === next ? prev : next));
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
  }, [ids]);

  return active;
}
