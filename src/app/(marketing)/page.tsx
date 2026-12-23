import { CtaSection } from "@/components/home/cta-section";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { PlatformsSection } from "@/components/home/platforms-section";
import { TrustSection } from "@/components/home/trust-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <PlatformsSection />
      <TrustSection />
      <HowItWorks />
      <CtaSection />
    </>
  );
}
