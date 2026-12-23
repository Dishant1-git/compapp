import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";

export function CtaSection() {
  return (
    <section className="relative overflow-hidden border-t py-24 sm:py-32 lg:py-40">
      {/* A low sunset on the left, a rosy glow on the right: both worlds at once. */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(40rem_24rem_at_15%_110%,var(--brand-sky),transparent_70%),radial-gradient(40rem_24rem_at_85%_110%,var(--brand-rose),transparent_70%)] opacity-25" />
      <Container className="relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-highlight">Free to join</p>
          <h2 className="mt-6 text-4xl leading-[1.05] font-medium tracking-tight text-balance sm:text-6xl">
            Your next story starts with a <em className="text-love pr-1">stranger.</em>
          </h2>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <ButtonLink href="/register" size="lg" variant="accent">
              Create your account
            </ButtonLink>
            <ButtonLink href="/login" variant="outline" size="lg">
              I already have one
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
