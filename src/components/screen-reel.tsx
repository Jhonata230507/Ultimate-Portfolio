"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [blocked, setBlocked] = useState(false);
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  const clip = clips[index];
  const showReel = clips.length > 0 && !failed;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % clips.length);
  }, [clips.length]);

  /* ------------------------------------------------------------------
     Ask for playback explicitly instead of trusting the `autoPlay` attribute.

     Two things make the attribute alone unreliable on a phone. React applies
     `muted` as a DOM property, so it can be absent from the markup the browser
     first parses — and a mobile autoplay policy that doesn't see a muted video
     refuses it outright. Setting it on the element before asking removes the
     race entirely.

     And when playback is refused anyway — iOS Low Power Mode blocks it whatever
     the markup says — the rejected promise has to be swallowed, or it surfaces
     as an unhandled rejection. The first frame stays on screen, which is the
     same thing reduced-motion visitors get.
  ------------------------------------------------------------------- */
  const start = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    /* React applies `muted` as a DOM property, so it can be missing from the
       markup the browser first parses — and a mobile autoplay policy that
       doesn't see a muted video refuses it outright. Setting it here removes
       the race. */
    video.muted = true;
    video
      .play()
      .then(() => setBlocked(false))
      .catch(() => setBlocked(true));
  }, []);

  useEffect(() => {
    if (!showReel || reduceMotion) return;
    start();
  }, [showReel, reduceMotion, clip?.src, start]);

  /* ------------------------------------------------------------------
     The rescue, for when the policy says no anyway — iOS Low Power Mode
     refuses muted autoplay outright, and no markup talks it round.

     Rather than leaving a play button for someone to aim at, this waits for the
     first touch *anywhere* on the page. A touch is a user gesture, which is
     precisely what the policy was holding out for, and on a phone the gesture
     that begins a scroll is one — so the reel starts as the visitor scrolls
     into the hero, which is what they were going to do regardless. It reads as
     automatic because nothing was ever asked of them.

     `once` per event, so this costs a single listener and unhooks itself.
  ------------------------------------------------------------------- */
  useEffect(() => {
    if (!blocked || reduceMotion) return;

    const events = ["pointerdown", "touchstart", "keydown"] as const;
    for (const type of events) {
      document.addEventListener(type, start, { once: true, passive: true });
    }
    return () => {
      for (const type of events) {
        document.removeEventListener(type, start);
      }
    };
  }, [blocked, reduceMotion, start]);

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
            ref={videoRef}
            key={clip.src}
            // Reduced-motion visitors get a still frame instead of a reel.
            autoPlay={!reduceMotion}
            muted
            playsInline
            loop={clips.length === 1 && !reduceMotion}
            /* Back to `auto`. It was `metadata` to keep the reel from racing
               the hero photograph for bandwidth — but the element is only
               mounted once the hero has settled now, so that job is already
               done, and `metadata` leaves a mobile browser deciding for itself
               whether it has enough buffered to start. */
            preload="auto"
            onEnded={reduceMotion ? undefined : next}
            onError={() => setFailed(true)}
            /* Once the data is there, ask again. The first attempt fires as
               soon as the element mounts, which can be before the browser has
               enough buffered to honour it. */
            onLoadedData={reduceMotion ? undefined : start}
            /* Deliberately still `pointer-events-none` by inheritance. The
               stage is a decorative sheet over the whole viewport and must stay
               click-through; the gesture listener above catches the touch from
               the document instead, so nothing here needs to be a target. */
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
