import { GUTTER } from "@/lib/layout";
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

/* Tinted, not lit. The palette's three accents carry a text-shadow when used
   through the `text-neon` utility, and six glowing pills in a row would eat
   the whole section's neon budget — so these take the hues at low intensity
   and leave the glow to the monitor. */
const accents = {
  cyan: "border-neon-cyan/30 bg-neon-cyan/8 text-neon-cyan",
  amber: "border-neon-amber/30 bg-neon-amber/8 text-neon-amber",
  lime: "border-neon-lime/30 bg-neon-lime/8 text-neon-lime",
} as const;

/* Grouped so the colour means something: what you draw in, what you prototype
   in, and what you practise. Colour-coding beats decoration. */
const tools = [
  { label: "Figma", accent: "cyan" },
  { label: "Adobe XD", accent: "cyan" },
  { label: "Protopie", accent: "amber" },
  { label: "Framer", accent: "amber" },
  { label: "User Research", accent: "lime" },
  { label: "Design Systems", accent: "lime" },
] satisfies { label: string; accent: keyof typeof accents }[];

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
      <div className="flex min-h-[calc(100svh-12rem)] flex-col justify-center gap-12 sm:gap-14">
        <header>
          <p className="eyebrow mb-6">01 — About</p>

          <h2 className="text-[clamp(2.25rem,6vw,4rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
            {site.name}
          </h2>

          <p className="mt-4 font-mono text-xs tracking-[0.24em] text-neon-cyan/80 uppercase sm:text-sm">
            Product Designer
          </p>
        </header>

        <p className="max-w-2xl text-lg leading-relaxed text-haze-300 text-pretty">
          I specialize in designing highly practical, visually refined user
          interfaces that align user needs with business goals. With a keen eye
          for detail and a structured approach to UX research, I translate
          complex workflows into elegant, responsive layouts.
        </p>

        <div>
          <p className="eyebrow mb-7">My core focus</p>

          <ol className="grid gap-8 sm:grid-cols-3 sm:gap-7">
            {focus.map((item) => (
              <li key={item.index}>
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
              </li>
            ))}
          </ol>
        </div>

        {/* Plain list, not buttons — these are labels, so they get no hover or
            focus affordance that would imply otherwise. */}
        <ul className="flex flex-wrap gap-2.5">
          {tools.map((tool) => (
            <li
              key={tool.label}
              className={`rounded-full border px-3.5 py-1.5 text-sm ${accents[tool.accent]}`}
            >
              {tool.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
