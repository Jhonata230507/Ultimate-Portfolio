"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
  const videoRef = useRef<HTMLVideoElement>(null);

  const clip = clips[index];
  const showReel = clips.length > 0 && !failed;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % clips.length);
  }, [clips.length]);

  /* React applies `muted` as a DOM property, so it can be missing from the
     markup the browser first parses — and a mobile autoplay policy that doesn't
     see a muted video refuses it outright. Setting it here, every time, removes
     the race. The rejection is swallowed: a refusal is a normal outcome, not an
     error, and an unhandled rejection helps nobody. */
  const start = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    void video.play().catch(() => {});
  }, []);

  /* ------------------------------------------------------------------
     Keep asking, from every angle, until it takes.

     The previous version armed the retry only after `play()` rejected — and
     that was the bug. A rejected promise is not a reliable signal: some
     browsers resolve `play()` and then leave the video paused anyway, so
     nothing was ever armed and a tap was the only thing left. Detecting the
     refusal is unreliable; simply asking again is not.

     So four attempts, unconditionally:

       mount / source change   the ordinary path
       loadeddata              in case the first ask beat the buffer
       first gesture           a touch is exactly the user activation the
                               policy was holding out for, and on a phone the
                               touch that starts a scroll is one — so it takes
                               hold as the visitor scrolls into the hero,
                               without anything being asked of them
       visibilitychange        returning to a backgrounded tab

     None of it is gated on `prefers-reduced-motion` any more. The zoom still
     honours that setting; a muted clip playing inside a photograph is closer to
     ambient content than to interface motion, and the alternative was a video
     that silently refuses to start on any phone with the setting enabled.
  ------------------------------------------------------------------- */
  useEffect(() => {
    if (!showReel) return;

    start();

    const gestures = ["pointerdown", "touchstart", "keydown"] as const;
    for (const type of gestures) {
      document.addEventListener(type, start, { once: true, passive: true });
    }
    document.addEventListener("visibilitychange", start);

    return () => {
      for (const type of gestures) {
        document.removeEventListener(type, start);
      }
      document.removeEventListener("visibilitychange", start);
    };
  }, [showReel, clip?.src, start]);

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

      {/* Clipped to the exact outline of the rendered screen, so nothing ever
          spills onto the bezel. */}
      <div
        className="relative size-full overflow-hidden bg-black"
        style={{ clipPath: "var(--screen-clip)" }}
      >
        {/* ----------------------------------------------------------
            The plane of the glass.

            The clip above gets the outline right; this gets the picture
            right. The monitor stands at an angle to an isometric camera, so
            its screen is a parallelogram leaning `--screen-skew` out of the
            horizontal — and anything laid out flat inside the clip is a flat
            rectangle with its corners trimmed off, which reads as a decal
            stuck on the glass rather than as what the glass is showing.

            So the reel is laid out in a box the shape the screen *would* be
            square to the camera, and sheared onto the real one. Two things
            fall out of that beyond the obvious. The box is 1.48:1 instead of
            the bounding box's near-square, so `object-cover` takes a 16:9
            clip in at the sides instead of halving it. And every point inside
            it is on the glass, so the reel, the boot screen and the About
            card can all use their whole box — laid out flat, the only area
            safe at any x is the 28% band where the leaning top and bottom
            edges overlap.

            The height and the offset are a hair over what the quad needs
            (67% / -1.5% against 64.4% / 0%), so the shear can't leave a
            sliver of bare box at the trailing corner. The clip eats the
            difference.
        ----------------------------------------------------------- */}
        <div
          className="absolute inset-x-0 top-[-1.5%] h-[67%] origin-top-left"
          style={{ transform: "skewY(var(--screen-skew))" }}
        >
          {showReel ? (
            <video
              ref={videoRef}
              key={clip.src}
              autoPlay
              muted
              playsInline
              loop={clips.length === 1}
              /* Back to `auto`. It was `metadata` to keep the reel from
                 racing the hero render for bandwidth — but the element is only
                 mounted once the hero has settled now, so that job is already
                 done, and `metadata` leaves a mobile browser deciding for
                 itself whether it has enough buffered to start. */
              preload="auto"
              onEnded={next}
              onError={() => setFailed(true)}
              /* Once the data is there, ask again. The first attempt fires as
                 soon as the element mounts, which can be before the browser
                 has enough buffered to honour it. */
              onLoadedData={start}
              /* Deliberately still `pointer-events-none` by inheritance. The
                 stage is a decorative sheet over the whole viewport and must
                 stay click-through; the gesture listener above catches the
                 touch from the document instead, so nothing here needs to be a
                 target. */
              className="size-full object-cover opacity-90"
            >
              {clip.webm && <source src={clip.webm} type="video/webm" />}
              <source src={clip.src} type="video/mp4" />
            </video>
          ) : (
            <BootScreen />
          )}

          {children}

          {/* Clip label, bottom-left of the screen. Inside the plane with
              everything else: a flat label would be clipped clean off down
              here, where the glass has already leaned away. */}
          {showReel && clip.label && (
            <span className="pointer-events-none absolute bottom-[7%] left-[4%] font-mono text-[clamp(5px,0.55vw,10px)] tracking-[0.2em] text-neon-lime/80 uppercase">
              {clip.label}
            </span>
          )}
        </div>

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
