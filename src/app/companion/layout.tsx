import type { Metadata } from "next";
import Image from "next/image";
import { CompanionBottomNav, CompanionDesktopNav } from "@/components/companion/companion-nav";
import { NotificationBell } from "@/components/layout/notification-bell";
import { Theme } from "@/components/layout/theme";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { logout } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/dal";
import { companionBadges } from "@/lib/companion/badges";

export const metadata: Metadata = {
  title: { default: "Companion", template: "%s | Companion" },
};

// Where the little hearts float up from on the photo panel.
const HEARTS = [
  { left: "12%", delay: "0ms", size: "text-2xl" },
  { left: "30%", delay: "1800ms", size: "text-lg" },
  { left: "55%", delay: "900ms", size: "text-3xl" },
  { left: "74%", delay: "3000ms", size: "text-xl" },
  { left: "88%", delay: "4200ms", size: "text-lg" },
];

export default async function CompanionLayout({ children }: LayoutProps<"/companion">) {
  // Every Companion page needs an account. The pages check too, with their exact
  // URL for the return trip; the proxy usually redirects before either runs.
  const user = await requireUser("/companion");
  // Null until their profile is live: no tabs while they're still signing up.
  const badges = await companionBadges(user.id);

  return (
    <Theme world="companion" className="love-glow lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Large screens: a warm photo holds the mood beside the content. */}
      <aside className="grain relative hidden overflow-hidden lg:sticky lg:top-0 lg:block lg:h-dvh">
        <Image src="/images/companion-dinner.webp" alt="" fill priority sizes="42vw" className="drift object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-companion-wine/90 via-companion-wine/35 to-companion-accent/20" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-40 z-10 h-40">
          {HEARTS.map((h) => (
            <span
              key={h.left}
              className={`float-heart absolute bottom-0 text-companion-accent-2 opacity-0 ${h.size}`}
              style={{ left: h.left, "--delay": h.delay } as React.CSSProperties}
            >
              ♥
            </span>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 p-12 text-white xl:p-16">
          <p className="eyebrow text-companion-accent-2">Companion · Connection</p>
          <p className="mt-5 max-w-sm font-display text-5xl leading-[1.05] font-medium xl:text-6xl">
            Meet someone <em className="text-companion-accent-2">worth the evening.</em>
          </p>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-40 border-b bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Logo />
              <span className="eyebrow inline-flex items-center gap-1.5 border-l pl-3 text-primary">
                <span aria-hidden>♥</span> Companion
              </span>
            </div>
            {badges && <CompanionDesktopNav badges={badges} />}
            <div className="flex items-center gap-1">
              <NotificationBell userId={user.id} />
              <form action={logout}>
                <Button type="submit" variant="ghost" size="sm">
                  Log out
                </Button>
              </form>
            </div>
          </div>
        </header>
        {/* Bottom padding clears the phone tab bar. */}
        <main className={badges ? "flex flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0" : "flex flex-1 flex-col"}>
          {children}
        </main>
        {badges && <CompanionBottomNav badges={badges} />}
      </div>
    </Theme>
  );
}
