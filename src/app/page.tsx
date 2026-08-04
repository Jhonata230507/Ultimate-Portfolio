import { AboutSection } from "@/components/about";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { ProcessSection } from "@/components/process";
import { WorkSection } from "@/components/work";

export default function Home() {
  return (
    <>
      <Hero />

      {/* About is the hero's landing point — the monitor transition ends on
          this exact layout — so it has to come first and immediately. */}
      <AboutSection />

      <WorkSection />

      <ProcessSection />

      <Footer />
    </>
  );
}
