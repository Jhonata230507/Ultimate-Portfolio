import { AboutSection } from "@/components/about";
import { Hero } from "@/components/hero";
import { WorkSection } from "@/components/work";
import { GUTTER } from "@/lib/layout";
import { navItems } from "@/lib/site";

const built = new Set(["about", "work"]);

export default function Home() {
  return (
    <>
      <Hero />

      {/* About is the hero's landing point — the monitor transition ends on
          this exact layout — so it has to come first and immediately. */}
      <AboutSection />

      <WorkSection />

      {/* Stubs for the sections still to come — they give the header's
          active-section tracking something real to resolve against. */}
      {navItems
        .filter((item) => !built.has(item.id))
        .map((item) => (
          <section
            key={item.id}
            id={item.id}
            className={`flex min-h-[80svh] flex-col justify-center py-24 sm:py-28 ${GUTTER}`}
          >
            <p className="eyebrow mb-4">
              {item.index} — {item.label}
            </p>
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] leading-tight font-medium tracking-[-0.02em] text-haze-500">
              {item.label} section
            </h2>
          </section>
        ))}
    </>
  );
}
