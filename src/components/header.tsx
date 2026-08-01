"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useLenis } from "lenis/react";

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
        className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4"
      >
        <nav
          aria-label="Main"
          data-scrolled={scrolled}
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-5 data-[scrolled=true]:glass data-[scrolled=true]:py-2.5"
        >
          {/* Wordmark */}
          <button
            type="button"
            onClick={() => lenis?.scrollTo(0, { duration: 1.2 })}
            className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-cyan"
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
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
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

          {/* Desktop CTA */}
          <a
            href={`mailto:${site.email}`}
            className="btn-neon hidden !px-5 !py-2 !text-[0.8125rem] md:inline-flex"
          >
            Let&rsquo;s talk
          </a>

          {/* Mobile trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="relative flex size-10 items-center justify-center rounded-full border border-white/10 text-haze-100 transition-colors duration-300 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-cyan md:hidden"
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

            <motion.ul
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                visible: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
                hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
              }}
              className="relative flex h-full flex-col justify-center gap-2 px-8"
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
                    <span className="font-mono text-xs text-haze-500">{item.index}</span>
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

              <motion.li
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8"
              >
                <a href={`mailto:${site.email}`} className="btn-neon w-full">
                  Let&rsquo;s talk
                </a>
              </motion.li>
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
