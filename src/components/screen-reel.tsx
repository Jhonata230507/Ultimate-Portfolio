"use client";

import { useCallback, useState } from "react";
import { useReducedMotion } from "motion/react";

export type Clip = {
  /** Path under /public, e.g. "/reel/case-study-01.mp4" */
  src: string;
  /** Optional WebM sibling — served first when the browser supports it. */
  webm?: string;
  /** Shown in the corner of the screen while the clip plays. */
  label?: string;
};

/**
 * The CRT. Sits inside the monitor bezel of the hero photograph and cycles
 * through `clips`. With no clips (or if a file 404s) it falls back to a boot
 * screen so the monitor is never just a black hole.
 */
export function ScreenReel({
  clips = [],
  children,
}: {
  clips?: Clip[];
  /** Rendered over the reel and under the CRT texture, inside the keystone. */
  children?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const reduceMotion = useReducedMotion();

  const clip = clips[index];
  const showReel = clips.length > 0 && !failed;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % clips.length);
  }, [clips.length]);

  return (
    <div
      className="absolute"
      style={{
        left: "var(--screen-x)",
        top: "var(--screen-y)",
        width: "var(--screen-w)",
        height: "var(--screen-h)",
      }}
    >
      {/* Light spilling off the screen into the room. The blur radius steps
          down on a phone: it's the one expensive paint in here, and at this
          size the difference isn't visible. */}
      <div
        aria-hidden
        className="screen-flicker pointer-events-none absolute -inset-[18%] -z-10 rounded-[30%] bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--color-neon-cyan)_22%,transparent),transparent_70%)] blur-lg md:blur-2xl"
      />

      {/* Clipped to the exact keystone of the photographed screen, so nothing
          ever spills onto the silver bezel. */}
      <div
        className="relative size-full overflow-hidden bg-black"
        style={{ clipPath: "var(--screen-clip)" }}
      >
        {showReel ? (
          <video
            key={clip.src}
            // Reduced-motion visitors get a still frame instead of a reel.
            autoPlay={!reduceMotion}
            muted
            playsInline
            loop={clips.length === 1 && !reduceMotion}
            /* `metadata`, not `auto`. The hero photograph is the thing the
               preloader is waiting on and the thing the visitor actually sees
               first; a reel that grabs the whole file up front is competing
               with it for the same connection. */
            preload="metadata"
            onEnded={reduceMotion ? undefined : next}
            onError={() => setFailed(true)}
            className="size-full object-cover opacity-90"
          >
            {clip.webm && <source src={clip.webm} type="video/webm" />}
            <source src={clip.src} type="video/mp4" />
          </video>
        ) : (
          <BootScreen />
        )}

        {children}

        {/* Clip label, bottom-left of the screen. */}
        {showReel && clip.label && (
          <span className="pointer-events-none absolute bottom-[6%] left-[5%] font-mono text-[clamp(5px,0.55vw,10px)] tracking-[0.2em] text-neon-lime/80 uppercase">
            {clip.label}
          </span>
        )}

        {/* CRT scanlines. A 3px pattern is only a scanline at 1:1 — the hero
            dive scales this box past 5x, where it would read as fat stripes,
            so the hero fades it out through `--reel-scanlines` and swaps in an
            unscaled layer of its own. */}
        {/* The blend is desktop-only. `mix-blend-mode` forces the compositor
            to read back what's underneath, which is the last thing it needs
            to be doing while the whole subtree is mid-zoom on a phone; plain
            alpha over a near-black screen looks near enough. */}
        <div
          aria-hidden
          style={{ opacity: "calc(0.35 * var(--reel-scanlines, 1))" }}
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0.55)_0px,rgba(0,0,0,0.55)_1px,transparent_1px,transparent_3px)] md:mix-blend-overlay"
        />

        {/* Tube vignette — darkens the corners like real glass. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_36px_10px_rgba(0,0,0,0.8)]"
        />

        {/* Glare from the desk lamp, which sits to the upper-left. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,159,28,0.14)_0%,transparent_38%,transparent_62%,rgba(255,255,255,0.05)_100%)]"
        />
      </div>
    </div>
  );
}

/** Shown until real clips are dropped into /public/reel. */
function BootScreen() {
  return (
    <div className="flex size-full flex-col justify-center gap-[3%] bg-[radial-gradient(ellipse_at_50%_45%,#0a2530_0%,#03080b_75%)] px-[6%] font-mono text-neon-lime">
      <p className="text-[clamp(5px,0.62vw,11px)] leading-relaxed tracking-wider opacity-80">
        &gt; loading reel...
      </p>
      <p className="text-[clamp(5px,0.62vw,11px)] leading-relaxed tracking-wider opacity-60">
        &gt; 0 clips found
      </p>
      <p className="text-[clamp(5px,0.62vw,11px)] leading-relaxed tracking-wider">
        &gt; standby
        <span
          className="ml-1 inline-block w-[0.6em] bg-neon-lime align-baseline"
          style={{ animation: "caret 1.1s step-end infinite" }}
        >
          &nbsp;
        </span>
      </p>
    </div>
  );
}
