import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

/**
 * Full-screen opener, split in two: open roads on one side, a warm dinner on
 * the other, meeting in the middle under one headline. Each half is tinted in
 * its own world's colours, so the two moods are felt before anyone scrolls.
 */
export function Hero() {
  return (
    <section className="grain relative flex min-h-[100svh] items-end overflow-hidden">
      <div aria-hidden className="absolute inset-0 grid grid-rows-2 md:grid-cols-2 md:grid-rows-1">
        <div className="relative overflow-hidden">
          <Image src="/images/trips-hikers.webp" alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="drift object-cover object-[50%_30%]" />
          {/* Sky blue into deep ocean. */}
          <div className="absolute inset-0 bg-gradient-to-br from-brand-sky/40 via-trips-primary/50 to-background/90" />
        </div>
        <div className="relative overflow-hidden">
          <Image src="/images/companion-dinner.webp" alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="drift object-cover" />
          {/* Rose into wine. */}
          <div className="absolute inset-0 bg-gradient-to-bl from-brand-rose/40 via-companion-wine/55 to-background/90" />
        </div>
      </div>
      {/* Melts both photos into the page so the headline stays readable. */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

      <Container className="relative z-10 pt-32 pb-14 text-center sm:pb-20 lg:pb-24">
        <p className="reveal eyebrow text-highlight">Places &amp; people · One account</p>
        <h1
          className="reveal mx-auto mt-5 max-w-5xl text-[3rem] leading-[1] font-medium tracking-tight text-balance sm:text-7xl lg:text-[6rem]"
          style={delay(150)}
        >
          Go <em className="text-travel pr-2">somewhere.</em>
          <br />
          Meet <em className="text-love pr-2">someone.</em>
        </h1>
        <p className="reveal mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg" style={delay(300)}>
          Join group trips with travellers going your way, or meet verified people near you who want the
          same evening you do. One account opens both.
        </p>
        <div className="reveal mt-9 flex flex-col justify-center gap-3 sm:flex-row" style={delay(450)}>
          <ButtonLink
            href="/trips"
            size="lg"
            className="bg-gradient-to-r from-brand-sky to-brand-accent-light text-background hover:bg-transparent hover:brightness-110"
          >
            <span aria-hidden>✈</span> Explore Stranger Trips
          </ButtonLink>
          <ButtonLink
            href="/companion"
            size="lg"
            className="bg-gradient-to-r from-brand-rose to-brand-accent-light text-background hover:bg-transparent hover:brightness-110"
          >
            <span aria-hidden>♥</span> Join Companion
          </ButtonLink>
        </div>

        <ul className="reveal mx-auto mt-12 flex max-w-2xl flex-wrap justify-center gap-2 text-xs text-muted-foreground" style={delay(600)}>
          {["Live-selfie verified", "Chat only after a yes", "SOS on every trip", "ID-checked travellers"].map((item) => (
            <li key={item} className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 backdrop-blur">
              {item}
            </li>
          ))}
        </ul>
      </Container>

      <a
        href="#platforms"
        className="absolute right-8 bottom-10 z-10 hidden flex-col items-center gap-3 text-muted-foreground transition-colors hover:text-foreground lg:flex"
      >
        <span className="eyebrow [writing-mode:vertical-rl]">Scroll</span>
        <span aria-hidden className="h-14 w-px bg-current opacity-50" />
      </a>
    </section>
  );
}
