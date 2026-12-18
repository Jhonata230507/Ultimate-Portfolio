import { AboutSection } from "@/components/about";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { ProcessSection } from "@/components/process";
import { WorkSection } from "@/components/work";

export default function Home() {
  return (
    <>
      <Hero />

      <AboutSection />

      <WorkSection />

      <ProcessSection />

      <Footer />
    </>
  );
}
