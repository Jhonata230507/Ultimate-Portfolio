"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { useLenis } from "lenis/react";

import { ContactCopy } from "@/components/contact-copy";
import { GUTTER } from "@/lib/layout";
import { navItems, site } from "@/lib/site";
import { useActiveSection } from "@/hooks/use-active-section";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lenis = useLenis();

  const ids = useMemo(() => navItems.map((item) => item.id), []);
  const active = useActiveSection(ids);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // Lock the page while the drawer is open.
  useEffect(() => {
    if (!lenis) return;
    if (menuOpen) lenis.stop();
    else lenis.start();
  }, [menuOpen, lenis]);

  // Escape closes the drawer.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const goTo = (id: string) => {
    setMenuOpen(false);
    const target = document.getElementById(id);
    if (!target) return;

    if (lenis) {
      // Lenis has to be running again before it will accept a scroll.
      lenis.start();
      lenis.scrollTo(target, { offset: -80, duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        /* `GUTTER` rather than side padding of its own. The bar used to carry
           its own `max-w-6xl` and its own gutter, which made it the same *cap*
           as the page's column but not the same *column*: the page's measure
           has 32px of padding inside that cap, so the bar's edge overhung
           About's first character by exactly that much. Near-misses like this
           one are the hardest kind to see and the easiest kind to feel.

           Sharing the constant means the bar's left and right edges are the
           column, at every breakpoint, and stay the column if the measure is
           ever changed. The vertical padding stays here — that is the bar's
           own business, and nothing below has an opinion about it. */
        className={`fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4 ${GUTTER}`}
      >
        <nav
          aria-label="Main"
          data-scrolled={scrolled}
          /* Three columns rather than `justify-between`, so the nav is centred
             on the *bar* instead of on whatever space the wordmark leaves. The
             outer two are equal `1fr` and the middle is `auto`: the links sit
             dead centre no matter how wide the wordmark gets, which
             `justify-between` could only manage if both ends happened to
             measure the same. The right column is empty on desktop — the menu
             trigger is `md:hidden` — and that is the point; it's a
             counterweight, holding the centre against the wordmark.

             It keeps working at the small breakpoint too: there the links are
             the hidden ones, the middle collapses to nothing, and the two
             `1fr` columns put the wordmark and the trigger at opposite ends,
             which is exactly what `justify-between` was doing before. */
          /* ----------------------------------------------------------
             No `mx-auto max-w-6xl`: the header above is the column now, and
             two elements both trying to be the measure is how they drifted
             apart in the first place.

             The negative margin is the rest of it, and it is the part that
             was missing. Putting this box *on* the column lines up something
             nobody can see — at the top of the page the bar has no background
             at all, `glass` only arrives on scroll, so the only things on
             screen up here are the wordmark and the menu button. Those sit
             inside this padding, which left them inset from the column by
             16px and reading as a near-miss against the headings below.

             So the box is pushed out by exactly its own padding and the
             padding brings the content back: `-mx-4 px-4` nets to zero at the
             content edge. The wordmark starts where "01 — About" starts, and
             when the glass does appear on scroll it sits 16px proud of the
             column on each side, framing it rather than tracing it.

             `w-full` had to go with it — width 100% *plus* negative margins
             overhangs on the right by the whole 32px. Auto is the width that
             means "the parent, widened by my margins", which is the one
             wanted here.
          ----------------------------------------------------------- */
          className="-mx-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-2xl px-4 py-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:-mx-5 sm:px-5 data-[scrolled=true]:glass data-[scrolled=true]:py-2.5"
        >
          {/* Wordmark */}
          <button
            type="button"
            onClick={() => lenis?.scrollTo(0, { duration: 1.2 })}
            /* `justify-self-start`, or the button stretches to fill a whole
               `1fr` column and the back-to-top click target becomes a third of
               the bar's width — including the empty space beside the mark. */
            className="group flex items-center gap-2.5 justify-self-start rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-cyan"
          >
            <span className="relative flex size-2">
              <span className="absolute inset-0 rounded-full bg-neon-lime shadow-[0_0_10px_2px_var(--color-neon-lime)]" />
            </span>
            <span className="font-mono text-sm tracking-[0.18em] text-haze-100 uppercase">
              JC
              <span className="text-neon-lime">.</span>
            </span>
            <span className="sr-only">{site.name} — back to top</span>
          </button>

          {/* Desktop nav */}
          <ul className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => goTo(item.id)}
                    aria-current={isActive ? "true" : undefined}
                    className="group relative flex items-baseline gap-1.5 rounded-full px-3.5 py-2 text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-cyan"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-full border border-neon-cyan/25 bg-neon-cyan/10 shadow-[0_0_22px_-8px_var(--color-neon-cyan)]"
                      />
                    )}
                    <span className="font-mono text-[0.625rem] text-haze-500 transition-colors duration-300 group-hover:text-haze-300">
                      {item.index}
                    </span>
                    <span
                      className={
                        isActive
                          ? "text-neon"
                          : "text-haze-300 transition-colors duration-300 group-hover:text-haze-100"
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* The right-hand column, which until now has been empty on
              purpose — an equal `1fr` holding the nav centred against the
              wordmark. It still does that; it just has something in it above
              `md`, where there is room for three more targets beside three
              nav links. Below that the trigger has the column to itself. */}
          <ContactCopy className="col-start-3 hidden justify-self-end md:flex" />

          {/* ------------------------------------------------------------
              Mobile trigger.

              `col-start-3` is load-bearing, and the lack of it is why this
              was sitting in the middle of the bar. The nav is three columns
              and three children, so the trigger landed in the third by
              counting — but the middle child is the desktop list, which is
              `hidden` below `md`, and a `display: none` child is not a grid
              item at all. It doesn't occupy its column; it leaves the grid
              entirely. So on a phone the trigger was the *second* item, and
              auto-placement put it in the `auto` column in the middle, with
              a whole empty `1fr` to its right and `justify-self-end` dutifully
              pinning it to the right-hand edge of a column that was only as
              wide as the button.

              Naming the column instead of counting to it is the fix, and it
              is also the honest description: this belongs at the end of the
              bar whatever else happens to be rendered.
          ------------------------------------------------------------- */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="relative col-start-3 flex size-10 items-center justify-center justify-self-end rounded-full border border-white/10 text-haze-100 transition-colors duration-300 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-cyan md:hidden"
          >
            <span className="sr-only">Menu</span>
            <span
              aria-hidden
              className="absolute h-px w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: menuOpen ? "rotate(45deg)" : "translateY(-3px)",
              }}
            />
            <span
              aria-hidden
              className="absolute h-px w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: menuOpen ? "rotate(-45deg)" : "translateY(3px)",
              }}
            />
          </button>
        </nav>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 md:hidden"
          >
            <div
              className="absolute inset-0 bg-ink-900/80 backdrop-blur-xl"
              onClick={() => setMenuOpen(false)}
            />

            {/* ----------------------------------------------------------
                The drawer's contents: the links, and under them the same
                three contacts the bar carries above `md`.

                They were only ever hidden on a phone because there is no
                room for them in a 40px-tall bar next to a menu button — not
                because a phone is the wrong place for them. It is the right
                place: tapping a number on a phone is how someone actually
                reaches you. The drawer is where the room is.

                A wrapper around the list rather than more children inside
                it: an `ul` may only contain `li`, and the contacts are not
                navigation. The backdrop's click-to-close is a sibling of
                this box and untouched by it.
            ----------------------------------------------------------- */}
            <div className="relative flex h-full flex-col justify-center gap-10 px-8">
              <motion.ul
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  visible: {
                    transition: { staggerChildren: 0.06, delayChildren: 0.08 },
                  },
                  hidden: {
                    transition: { staggerChildren: 0.03, staggerDirection: -1 },
                  },
                }}
                className="flex flex-col gap-2"
              >
                {navItems.map((item) => (
                  <motion.li
                    key={item.id}
                    variants={{
                      hidden: { opacity: 0, y: 24 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <button
                      type="button"
                      onClick={() => goTo(item.id)}
                      className="flex w-full items-baseline gap-4 border-b border-white/8 py-5 text-left"
                    >
                      <span className="font-mono text-xs text-haze-500">
                        {item.index}
                      </span>
                      <span
                        className={
                          active === item.id
                            ? "text-neon text-3xl"
                            : "text-3xl text-haze-100"
                        }
                      >
                        {item.label}
                      </span>
                    </button>
                  </motion.li>
                ))}
              </motion.ul>

              {/* Last in, after the links have landed — they are the reason
                the drawer was opened, and this is the offer underneath
                them. `pill` rather than `icon`: there is no hover on a
                phone, so a bare circle would be an unlabelled button that
                silently takes over your clipboard. */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{
                  duration: 0.5,
                  delay: 0.3,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <p className="eyebrow mb-4">Tap to copy</p>
                <ContactCopy
                  variant="pill"
                  className="flex flex-wrap gap-2.5"
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
