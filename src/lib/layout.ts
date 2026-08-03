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
