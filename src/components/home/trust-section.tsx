import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

/** What keeps people safe, on both sides. Every line here is something the app really does. */
const promises = [
  {
    icon: "📸",
    title: "Real faces only",
    text: "Every Companion profile passes a live selfie check before anyone can see it.",
    tone: "from-brand-rose/25",
  },
  {
    icon: "💌",
    title: "Chat after a yes",
    text: "You ask first. Nobody can message you until you accept, and you can block anyone at any time.",
    tone: "from-brand-rose/25",
  },
  {
    icon: "🪪",
    title: "ID-checked travellers",
    text: "Everyone on a group trip uploads a photo ID, so you know who's in the van.",
    tone: "from-brand-sky/25",
  },
  {
    icon: "🆘",
    title: "Help in one tap",
    text: "Call 112 or your trip leader, or send your trip details to family on WhatsApp.",
    tone: "from-brand-sky/25",
  },
];

export function TrustSection() {
  return (
    <section className="border-t py-20 sm:py-28 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow="Safety first"
          title="Adventure, with people you can trust."
          description="Meeting strangers should feel exciting, not risky. These are the rules we built in from day one."
        />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p, i) => (
            <Reveal
              key={p.title}
              as="li"
              delay={i * 100}
              className={cn(
                "rounded-xl border bg-gradient-to-b to-transparent p-6 transition-transform duration-500 ease-(--ease-out) hover:-translate-y-1",
                p.tone,
              )}
            >
              <span aria-hidden className="text-3xl">
                {p.icon}
              </span>
              <h3 className="mt-5 font-display text-2xl tracking-tight">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
