"use client";

import { ReactLenis } from "lenis/react";
import type { ReactNode } from "react";

/**
 * Inertia scrolling for the whole document.
 *
 * Lenis still moves the real scroll position (it does not transform a
 * wrapper), so `window.scrollY`, Motion's `useScroll` and IntersectionObserver
 * all keep working normally.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.11,
        duration: 1.1,
        // Trackpads and touch devices already have native inertia; letting
        // Lenis add its own on top feels laggy.
        smoothWheel: true,
        syncTouch: false,
      }}
    >
      {children}
    </ReactLenis>
  );
}
