"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { blockPerson, sendDirectMessage } from "@/lib/companion/connection-actions";
import type { DirectChatMessage, Person } from "@/lib/companion/connections";
import { cn } from "@/lib/utils";
import { ProfileCard } from "./profile-card";

/** How often to check for new messages while the page is open. */
const POLL_MS = 4000;

const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });

/** A one-to-one Companion chat. New messages arrive by polling, like the trip group chat. */
export function DirectChat({ chatId, person, initial }: { chatId: string; person: Person; initial: DirectChatMessage[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  // Set when the chat stops being available (the other person blocked).
  const [closed, setClosed] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef(initial.at(-1)?.createdAt);

  const poll = useCallback(async () => {
    const after = lastRef.current ? `?after=${encodeURIComponent(lastRef.current)}` : "";
    try {
      const res = await fetch(`/api/companion/chats/${chatId}/messages${after}`, { cache: "no-store" });
      if (res.status === 404) return setClosed(true);
      if (!res.ok) return;
      const { messages: fresh } = (await res.json()) as { messages: DirectChatMessage[] };
      if (!fresh.length) return;
      lastRef.current = fresh.at(-1)!.createdAt;
      setMessages((current) => {
        const seen = new Set(current.map((m) => m.id));
        return [...current, ...fresh.filter((m) => !seen.has(m.id))];
      });
    } catch {
      // Offline or a server hiccup: try again on the next tick.
    }
  }, [chatId]);

  useEffect(() => {
    if (closed) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") poll();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [poll, closed]);

  // Keep the newest message in view.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setError(undefined);
    const result = await sendDirectMessage(chatId, text).catch(() => null);
    setSending(false);
    if (!result?.ok) return setError(result?.error ?? "Couldn't send. Try again.");
    setDraft("");
    await poll();
  }

  async function block() {
    if (!confirmBlock) return setConfirmBlock(true);
    const result = await blockPerson(chatId).catch(() => null);
    if (result?.ok) router.push("/companion/chats");
    else setError(result?.error ?? "Couldn't block. Try again.");
  }

  return (
    <div className="flex h-[calc(100dvh-8rem-env(safe-area-inset-bottom))] flex-col overflow-hidden border-y bg-card sm:rounded-xl sm:border md:h-[calc(100dvh-7rem)]">
      {/* Who you're talking to. */}
      <header className="flex items-center gap-3 border-b px-3 py-3 sm:px-4">
        <Link href="/companion/chats" aria-label="Back to chats" className="grid size-9 place-items-center rounded-full hover:bg-muted">
          ←
        </Link>
        <button type="button" onClick={() => setShowProfile((s) => !s)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          {person.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- private, auth-gated image
            <img src={person.photoUrl} alt="" className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="size-10 shrink-0 rounded-full bg-muted" />
          )}
          <span className="min-w-0">
            <span className="block truncate font-semibold">{person.name}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {showProfile ? "Hide profile" : "View profile"}
            </span>
          </span>
        </button>
        <Button type="button" variant="ghost" size="sm" onClick={block} className={cn(confirmBlock && "text-destructive")}>
          {confirmBlock ? "Tap to confirm" : "Block"}
        </Button>
      </header>

      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto bg-background/60 p-3 sm:p-5" aria-live="polite">
        {showProfile && (
          <div className="mx-auto mb-6 max-w-sm">
            <ProfileCard profile={person} />
          </div>
        )}
        {messages.length === 0 && (
          <div className="py-12 text-center">
            <p aria-hidden className="text-4xl">💞</p>
            <p className="mt-3 font-display text-2xl">You and {person.name} are connected.</p>
            <p className="mt-1 text-sm text-muted-foreground">Say hello. Keep it kind, and meet in public places first.</p>
          </div>
        )}
        {messages.map((m, i) => {
          const d = day.format(new Date(m.createdAt));
          const showDay = i === 0 || day.format(new Date(messages[i - 1].createdAt)) !== d;
          return (
            <div key={m.id}>
              {showDay && <p className="my-3 text-center text-xs font-medium text-muted-foreground">{d}</p>}
              <div className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 shadow-sm sm:max-w-[70%]",
                    m.mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-card",
                  )}
                >
                  <p className="text-sm break-words whitespace-pre-wrap">{m.body}</p>
                  <p className={cn("mt-0.5 text-right text-[10px]", m.mine ? "opacity-75" : "text-muted-foreground")}>
                    {time.format(new Date(m.createdAt))}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {closed ? (
        <p className="border-t p-4 text-center text-sm text-muted-foreground">This chat is no longer available.</p>
      ) : (
        <form onSubmit={send} className="flex items-end gap-2 border-t p-2 sm:p-3">
          <label htmlFor="dm-body" className="sr-only">
            Message
          </label>
          <textarea
            id="dm-body"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={1}
            maxLength={1000}
            placeholder={`Message ${person.name}…`}
            className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-2.5 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            onKeyDown={(e) => {
              // Enter sends; Shift+Enter makes a new line.
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <Button type="submit" disabled={sending || !draft.trim()} className="shrink-0">
            Send
          </Button>
        </form>
      )}
      {error && <p className="px-3 pb-2 text-center text-sm text-destructive">{error}</p>}
    </div>
  );
}
