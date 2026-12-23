import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { NoRequests } from "@/components/companion/request-list";
import { requireUser } from "@/lib/auth/dal";
import { companionBadges } from "@/lib/companion/badges";
import { getChatList } from "@/lib/companion/connections";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Chats",
};

const when = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

/** Today's messages show the time, older ones the date. */
function shortTime(iso: string) {
  const date = new Date(iso);
  return date.toDateString() === new Date().toDateString() ? time.format(date) : when.format(date);
}

export default async function ChatsPage() {
  const viewer = await requireUser("/companion/chats");
  if (!(await companionBadges(viewer.id))) redirect("/companion/join");
  const chats = await getChatList(viewer.id);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
      <p className="reveal eyebrow text-highlight">Chats</p>
      <h1 className="reveal mt-3 text-5xl leading-none font-medium tracking-tight">
        Your <em>people.</em>
      </h1>

      {chats.length ? (
        <ul className="mt-8 divide-y overflow-hidden rounded-xl border bg-card">
          {chats.map((chat) => (
            <li key={chat.id}>
              <Link href={`/companion/chats/${chat.id}`} className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-muted sm:px-5">
                {chat.person.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- private, auth-gated image
                  <img src={chat.person.photoUrl} alt="" className="size-14 shrink-0 rounded-full object-cover" />
                ) : (
                  <div className="size-14 shrink-0 rounded-full bg-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className={cn("truncate text-lg", chat.unread ? "font-bold" : "font-medium")}>{chat.person.name}</p>
                    {chat.lastMessage && (
                      <span className="shrink-0 text-xs text-muted-foreground">{shortTime(chat.lastMessage.at)}</span>
                    )}
                  </div>
                  <p className={cn("truncate text-sm", chat.unread ? "text-foreground" : "text-muted-foreground")}>
                    {chat.lastMessage
                      ? `${chat.lastMessage.mine ? "You: " : ""}${chat.lastMessage.body}`
                      : "You're connected. Say hello!"}
                  </p>
                </div>
                {chat.unread && <span className="size-2.5 shrink-0 rounded-full bg-primary" aria-label="New messages" />}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <NoRequests>
            No chats yet. When someone accepts your request, or you accept theirs, you&apos;ll find them here.
          </NoRequests>
        </div>
      )}
    </div>
  );
}
