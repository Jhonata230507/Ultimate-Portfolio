import { AboutSection } from "@/components/about";
import { Hero } from "@/components/hero";
import { navItems } from "@/lib/site";

export default function Home() {
  return (
    <>
      <Hero />

      {/* About is the hero's landing point — the monitor transition ends on
          this exact layout — so it has to come first and immediately. */}
      <AboutSection />

      {/* Stubs for now — they give the header's active-section tracking and the
          scroll animations something real to work against. Built out next. */}
      {navItems
        .filter((item) => item.id !== "about")
        .map((item) => (
          <section
            key={item.id}
            id={item.id}
            className="mx-auto flex min-h-[80svh] max-w-6xl flex-col justify-center px-6 py-24 sm:px-8"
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
