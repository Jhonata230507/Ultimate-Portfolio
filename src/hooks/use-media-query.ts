"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Reactive `matchMedia`. Returns false during SSR and on the first client
 * render, so anything gated on this must be an enhancement rather than
 * something the page needs in order to make sense.
 */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
