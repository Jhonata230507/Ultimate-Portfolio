export function AboutSection() {
  /* Exactly one viewport tall. The hero's fixed stage dissolves straight onto
     this, so it is the landing point of the monitor transition as well as a
     section in its own right. */
  return (
    <section id="about" className="relative h-[100svh] w-full bg-ink-900">
      <div className="mx-auto flex h-full max-w-6xl flex-col justify-center px-6 sm:px-8">
        <p className="eyebrow mb-5">01 — About</p>

        <h2 className="max-w-3xl text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.08] font-medium tracking-[-0.02em] text-balance">
          A decade of taste built in front of a screen like this one.
        </h2>

        <p className="mt-7 max-w-xl text-lg leading-relaxed text-haze-300 text-pretty">
          Now I ship design systems and production front-ends — the same
          curiosity that took the beige tower apart, pointed at interfaces
          people use every day.
        </p>
      </div>
    </section>
  );
}
