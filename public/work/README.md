# Project covers

Drop cover images here and point `projects[].image` in `src/lib/site.ts` at
them, e.g. `image: "/work/design-system.png"`.

Any card without an `image` draws a flat coloured panel instead — the same
arrangement as `/public/reel`, where the monitor falls back to a boot screen
when there are no clips, so the section lays out and animates correctly before
the assets exist.

## What size to export

There is no fixed aspect ratio to design against. The cover is `flex-1`: it
takes whatever height the viewport has left after the heading, so it's wider
and shorter on a laptop than on a phone. That's deliberate — it keeps the card
inside one screen at any window size.

So the placeholder reports its own dimensions. Open the section at the window
size you care about and read the figure off the panel, then **export at 2x**
those numbers for a retina display. `object-cover` handles the rest, so err
towards a slightly larger canvas and keep anything important away from the
edges — the crop moves with the viewport.
