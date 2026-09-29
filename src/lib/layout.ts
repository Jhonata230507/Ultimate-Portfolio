/**
 * The page's measure: one column, one set of side margins, shared by every
 * section.
 *
 * This exists as a constant rather than as a class repeated per section
 * because the sections had drifted onto different widths — About capped and
 * centred, Work running edge to edge — and a column that changes between
 * sections is the kind of thing you feel before you can name it. Anything
 * full-bleed (the hero) opts out by simply not using it.
 */
export const GUTTER = "mx-auto w-full max-w-6xl px-6 sm:px-8";

/**
 * The four accents at pill strength — a 30% border over an 8% fill, with the
 * hue at full for the text.
 *
 * Shared because About's tool tags and the footer's contact pills are the same
 * component in everything but size, and two copies of these values would drift
 * the first time one of them was nudged. Sizing stays with each use: the tags
 * are small, the contact pills are targets you have to hit.
 */
export const ACCENT = {
  cyan: "border-neon-cyan/30 bg-neon-cyan/8 text-neon-cyan",
  amber: "border-neon-amber/30 bg-neon-amber/8 text-neon-amber",
  lime: "border-neon-lime/30 bg-neon-lime/8 text-neon-lime",
  violet: "border-neon-violet/30 bg-neon-violet/8 text-neon-violet",
} as const;

export type Accent = keyof typeof ACCENT;
