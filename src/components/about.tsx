import { Reveal } from "@/components/reveal";
import { ACCENT, GUTTER, type Accent } from "@/lib/layout";
import { site } from "@/lib/site";

const focus = [
  {
    index: "01",
    title: "Intentional UI",
    body: "Striking the perfect balance between high-end visual aesthetics and absolute usability.",
  },
  {
    index: "02",
    title: "User-Centric Strategy",
    body: "Relying on user insights to guide design decisions, ensuring the final product genuinely solves a need.",
  },
  {
    index: "03",
    title: "Flawless Execution",
    body: "Delivering responsive, production-ready designs that maintain their premium feel across all devices.",
  },
];

/* Grouped so the colour means something: what you draw in, what you prototype
   in, and what you practise. Colour-coding beats decoration.

   Tinted, not lit: the accents carry a text-shadow through the `text-neon`
   utility, and six glowing pills in a row would eat the section's whole neon
   budget — so `ACCENT` takes the hues at low intensity and leaves the glow to
   the monitor. */
const tools = [
  { label: "Figma", accent: "cyan" },
  { label: "Adobe XD", accent: "cyan" },
  { label: "Protopie", accent: "amber" },
  { label: "Framer", accent: "amber" },
  { label: "User Research", accent: "lime" },
  { label: "Design Systems", accent: "lime" },
] satisfies { label: string; accent: Accent }[];

export function AboutSection() {
  /* `min-h` rather than `h`: this runs past a screenful on a phone, and a
     fixed height would crop it. The hero transition only depends on this
     section's *top* landing at the top of the viewport, which the flow gives
     for free — it doesn't care how tall the section is. */
  return (
    <section
      id="about"
      /* `GUTTER` is shared with Work — same measure, same side padding. The two
         sat on different columns before and it read as a wobble between
         sections. */
      className={`relative min-h-[100svh] bg-ink-900 py-24 sm:py-28 ${GUTTER}`}
    >
      {/* ----------------------------------------------------------------
          Four blocks, four separate reveals, and deliberately no delay ladder
          between them: the section is taller than the viewport, so each one
          crosses into view at its own moment and arrives as you reach it.
          Staggered offsets would only fight that — they matter when several
          things appear together, which is the case inside the focus grid
          below, not between these.

          `Reveal` is the client component; the section itself stays on the
          server. Wrapping is what buys that — variants would have meant
          marking this whole file `"use client"` for the sake of an entrance.
      ---------------------------------------------------------------- */}
      <div className="flex min-h-[calc(100svh-12rem)] flex-col justify-center gap-12 sm:gap-14">
        <Reveal>
          <header>
            <p className="eyebrow mb-6">01 — About</p>

            <h2 className="text-[clamp(2.25rem,6vw,4rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
              {site.name}
            </h2>

            <p className="mt-4 font-mono text-xs tracking-[0.24em] text-neon-cyan/80 uppercase sm:text-sm">
              {site.discipline}
            </p>
          </header>
        </Reveal>

        <Reveal>
          <p className="max-w-2xl text-lg leading-relaxed text-haze-300 text-pretty">
            I specialize in designing highly practical, visually refined user
            interfaces that align user needs with business goals. With a keen
            eye for detail and a structured approach to UX research, I translate
            complex workflows into elegant, responsive layouts.
          </p>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow mb-7">My core focus</p>
          </Reveal>

          <ol className="grid gap-8 sm:grid-cols-3 sm:gap-7">
            {focus.map((item, i) => (
              <li key={item.index}>
                {/* Three columns land in view together, so here the offsets
                    do the work — they read left to right instead of as one
                    block. */}
                <Reveal delay={i * 0.08}>
                  <p className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-neon-cyan">
                      {item.index}
                    </span>
                    <span className="text-base font-medium text-haze-100">
                      {item.title}
                    </span>
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-haze-300 text-pretty">
                    {item.body}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Plain list, not buttons — these are labels, so they get no hover or
            focus affordance that would imply otherwise. */}
        <Reveal>
          <ul className="flex flex-wrap gap-2.5">
            {tools.map((tool) => (
              <li
                key={tool.label}
                className={`rounded-full border px-3.5 py-1.5 text-sm ${ACCENT[tool.accent]}`}
              >
                {tool.label}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
