import { HandoffLift } from "@/components/handoff";
import { Reveal } from "@/components/reveal";
import { ACCENT, GUTTER, type Accent } from "@/lib/layout";
import { site } from "@/lib/site";

const focus = [
  {
    index: "01",
    title: "Intentional UI",
    body: "A balance of high-end visuals and real usability.",
  },
  {
    index: "02",
    title: "User-Centric Strategy",
    body: "Research and user insights guide every decision, so the product solves a real need.",
  },
  {
    index: "03",
    title: "Design to Code",
    body: "I build what I design with HTML, CSS, JavaScript, React and Next.js, so nothing gets lost between design and production.",
  },
];

/* Grouped so the colour means something: what you draw in, what you prototype
   in, what you practise, and what you build with. Colour-coding beats
   decoration.

   The code group is the one that earns its keep, and it's separated twice
   over — by hue, and by having its own row. The colour makes the "I can code
   too" claim land at a glance; the row break stops it being read as five more
   entries in the same inventory. Between them they do work the copy would
   otherwise have to, which is why neither row is labelled in words.

   Tinted, not lit: the accents carry a text-shadow through the `text-neon`
   utility, and a dozen glowing pills at rest would eat the section's whole
   neon budget — so `ACCENT` takes the hues at low intensity and leaves the
   glow to the monitor. The code group is the single exception, and only under
   the pointer: `tag-code` lights it on hover. */
type Tool = { label: string; accent: Accent };

/* What the design half is made of — drawn in, prototyped in, practised. Three
   hues, one row: they're variations on a single discipline, so they belong on
   the same line. */
const designTools = [
  { label: "Figma", accent: "cyan" },
  { label: "Framer", accent: "amber" },
  { label: "Webflow", accent: "amber" },
  { label: "User Research", accent: "lime" },
  { label: "Design Systems", accent: "lime" },
] satisfies Tool[];

/* And the other half, on its own line. The break is the argument: one row of
   mixed hues reads as a single inventory of "things I use", and the code tags
   were just five more entries in it. Set below, they stop being part of that
   list and become a second one — which is the shape the sentence above
   already has, design and then production. */
const codeTools = [
  { label: "HTML/CSS", accent: "violet" },
  { label: "JavaScript", accent: "violet" },
  { label: "React", accent: "violet" },
  { label: "Next.js", accent: "violet" },
  { label: "Tailwind", accent: "violet" },
] satisfies Tool[];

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
      {/* `HandoffLift` rather than a plain div: this block is the near half
          of the parallax out of the hero, and it travels a little further
          than the page does on the way in. It's a client wrapper for the same
          reason `Reveal` is — the section itself stays on the server. */}
      <HandoffLift className="flex min-h-[calc(100svh-12rem)] flex-col justify-center gap-12 sm:gap-14">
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
            I&rsquo;m a product designer who doesn&rsquo;t stop at the mockup. I
            design clear, refined interfaces that connect what users need with
            what the business wants, and I build them with real code. I turn
            complex workflows into simple, responsive experiences that feel
            great to use and are ready to ship.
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
                <Reveal delay={i * 0.14}>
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

        {/* Plain list, not buttons — these are labels, and nothing here is a
            link, so there is no focus affordance to imply otherwise. The code
            group's hover glow is the one exception and is deliberately not
            button-like: it brightens in place rather than lifting or
            underlining, so it reads as emphasis, not as something to click. */}
        <Reveal>
          {/* `gap-5` against the rows' own `gap-2.5`: double, because the
              design tags wrap to two lines on a phone and a separation that
              only just beats the wrap gap would read as one more wrapped row
              rather than a deliberate break. */}
          <div className="flex flex-col gap-5">
            <TagRow tools={designTools} />
            <TagRow tools={codeTools} />
          </div>

          {/* The sequence, reading as a caption to the two rows rather than a
              heading over them. It lands better here than it did as the
              eyebrow: up top it was a label competing with the section number,
              where down here it arrives *after* the evidence — the design
              tools, then the code ones — and names the run they just made.

              Inside the same `Reveal` as the tags, and on a margin rather than
              the parent's `gap-12`, so it travels with them as one block
              instead of appearing as a fifth thing in the section. */}
          <p className="mt-8 font-mono text-xs tracking-[0.22em] text-haze-300 uppercase sm:text-sm">
            Design <span className="text-haze-500">→</span> Prototype <span className="text-haze-500">→</span> Production
          </p>
        </Reveal>
      </HandoffLift>
    </section>
  );
}

/* One row of pills, rendered the same whichever group it is — the only thing
   that differs between them is the accent each tag carries, and that already
   lives in the data. */
function TagRow({ tools }: { tools: Tool[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {tools.map((tool) => (
        <li
          key={tool.label}
          /* Only the code group gets the hover treatment. Appended rather than
             folded into `ACCENT`, which the footer's contact pills share and
             which has no business carrying a behaviour meant for one group
             here. */
          className={`rounded-full border px-3.5 py-1.5 text-sm ${ACCENT[tool.accent]}${
            tool.accent === "violet" ? " tag-code" : ""
          }`}
        >
          {tool.label}
        </li>
      ))}
    </ul>
  );
}
