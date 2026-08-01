# Monitor reel

Videos dropped in this folder play inside the Samsung monitor in the hero.

## Adding a clip

1. Export at **1440×1008** (the photographed screen is ~1.43:1). Anything else
   still works — it gets `object-fit: cover`-cropped — but this ratio wastes no
   pixels.
2. Encode two versions. WebM is served first where supported:

   ```sh
   ffmpeg -i source.mov -an -c:v libvpx-vp9 -crf 34 -b:v 0 -vf scale=1440:1008 case-study.webm
   ffmpeg -i source.mov -an -c:v libx264 -crf 24 -pix_fmt yuv420p -movflags +faststart -vf scale=1440:1008 case-study.mp4
   ```

   `-an` strips audio — the reel is always muted, so shipping an audio track is
   dead weight.
3. Register it in the `clips` array at the top of
   [`src/components/hero.tsx`](../../src/components/hero.tsx):

   ```ts
   const clips: Clip[] = [
     { src: "/reel/case-study.mp4", webm: "/reel/case-study.webm", label: "Alegra — checkout" },
   ];
   ```

Clips play in order and loop back to the first. With the array empty, the
monitor shows a boot screen instead.

Keep each clip under ~3 MB — it is in the hero, so it competes with first paint.
Past ~15 MB total, move them to a CDN or Mux and swap `src` for the remote URL.

## Re-calibrating the screen overlay

If the hero photograph is ever replaced, the four numbers in
`src/app/globals.css` — `--screen-x/y/w/h` plus the `--screen-clip` polygon —
describe where the black screen sits as a percentage of the image. They were
measured off the source file by scanning for the luminance edge between the
near-black screen and the light bezel, not eyeballed.
