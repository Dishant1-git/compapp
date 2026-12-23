"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const icons = {
  discover: "M12 21s-7.5-4.6-9.5-9.3C1.2 8.4 3.3 5 6.7 5c2 0 3.6 1.1 4.3 2.6h2C13.7 6.1 15.3 5 17.3 5c3.4 0 5.5 3.4 4.2 6.7C19.5 16.4 12 21 12 21Z",
  requests: "M4 6h16v12H4zM4 7l8 6 8-6",
  chats: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z",
  profile: "M20 21v-1a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
};

type Badges = { requests: number; unread: number };

function links(badges: Badges) {
  return [
    { href: "/companion/discover", label: "Discover", icon: icons.discover, count: 0 },
    { href: "/companion/requests", label: "Requests", icon: icons.requests, count: badges.requests },
    { href: "/companion/chats", label: "Chats", icon: icons.chats, count: badges.unread },
    { href: "/companion", label: "Profile", icon: icons.profile, count: 0 },
  ];
}

function useIsActive() {
  const pathname = usePathname();
  // "/companion" itself is the profile page; the others match their section.
  return (href: string) => (href === "/companion" ? pathname === href : pathname.startsWith(href));
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Count({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-primary-foreground tabular-nums">
      {n > 9 ? "9+" : n}
      <span className="sr-only"> new</span>
    </span>
  );
}

/** Tabs in the header, for larger screens. */
export function CompanionDesktopNav({ badges }: { badges: Badges }) {
  const isActive = useIsActive();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {links(badges).map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(link.href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-300",
            isActive(link.href) ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {link.label}
          <Count n={link.count} />
        </Link>
      ))}
    </nav>
  );
}

/** App-style tab bar for phones. */
export function CompanionBottomNav({ badges }: { badges: Badges }) {
  const isActive = useIsActive();
  return (
    <nav
      aria-label="Companion"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-4">
        {links(badges).map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                isActive(link.href) ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon d={link.icon} />
              {link.label}
              <span className="absolute top-2 left-1/2 ml-2">
                <Count n={link.count} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
