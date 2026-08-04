"use client";

import { useEffect, useState } from "react";

import { site } from "@/lib/site";

/**
 * A clock is the one thing on a static page that cannot be rendered on the
 * server: the build machine's clock isn't the visitor's, and the mismatch is
 * exactly what React warns about. So this renders a dash until it mounts —
 * server and first client render agree on that dash — and only then reads the
 * time. It's also why this is the only client component in the footer.
 */
export function LocalTime() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: site.timeZone,
      /* Renders whatever `site.timeZone` actually is, so the label can't
         drift out of step with the number if that setting changes. */
      timeZoneName: "shortOffset",
    });

    const tick = () => setNow(format.format(new Date()).toUpperCase());
    tick();

    /* Twenty seconds, for a display accurate to the minute: a full minute
       would show the wrong value for up to 59 seconds after the boundary. */
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);

  return <>{now ?? "—"}</>;
}
