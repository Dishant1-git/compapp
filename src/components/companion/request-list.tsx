"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { answerRequest, blockPerson, cancelRequest } from "@/lib/companion/connection-actions";
import type { RequestItem } from "@/lib/companion/connections";
import type { ActionResult } from "@/lib/companion/types";
import { ProfileCard } from "./profile-card";

/** Run a request action, then refresh the page; shows the error if it fails. */
function useRequestAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function run(action: () => Promise<ActionResult>, after?: () => void) {
    setError(undefined);
    startTransition(async () => {
      const result = await action().catch(() => null);
      if (!result?.ok) return setError(result?.error ?? "Something went wrong. Try again.");
      after?.();
      router.refresh();
    });
  }
  return { run, pending, error };
}

function Who({ item }: { item: RequestItem }) {
  const { person } = item;
  return (
    <div className="flex items-center gap-4">
      {person.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- private, auth-gated image
        <img src={person.photoUrl} alt="" className="size-16 shrink-0 rounded-full object-cover ring-4 ring-accent" />
      ) : (
        <div className="size-16 shrink-0 rounded-full bg-muted" />
      )}
      <div className="min-w-0">
        <p className="font-display text-3xl leading-none font-medium">
          {person.name}
          {person.age !== null && <span className="ml-2 text-xl text-muted-foreground italic">{person.age}</span>}
        </p>
        {person.city && <p className="eyebrow mt-2 text-highlight">{person.city}</p>}
      </div>
    </div>
  );
}

/** A request someone sent me: see who it is, then accept, decline or block. */
export function IncomingRequest({ item }: { item: RequestItem }) {
  const router = useRouter();
  const { run, pending, error } = useRequestAction();
  const [confirmBlock, setConfirmBlock] = useState(false);

  return (
    <li className="reveal rounded-xl border bg-card p-5 sm:p-6">
      <Who item={item} />
      {item.note && (
        <blockquote className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed italic">“{item.note}”</blockquote>
      )}

      <details className="group mt-4">
        <summary className="cursor-pointer text-sm font-medium text-highlight-ink underline-offset-4 hover:underline">
          See {item.person.name}&apos;s full profile
        </summary>
        <div className="mt-4">
          <ProfileCard profile={item.person} />
        </div>
      </details>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" disabled={pending} onClick={() => run(() => answerRequest(item.id, false))}>
          Not now
        </Button>
        <Button
          type="button"
          disabled={pending}
          onClick={() => run(() => answerRequest(item.id, true), () => router.push(`/companion/chats/${item.id}`))}
        >
          <span aria-hidden>💞</span> Accept
        </Button>
      </div>
      <div className="mt-3 text-center">
        <button
          type="button"
          disabled={pending}
          onClick={() => (confirmBlock ? run(() => blockPerson(item.id)) : setConfirmBlock(true))}
          className="text-xs text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
        >
          {confirmBlock ? `Tap again to block ${item.person.name}` : "Block this person"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}

/** A request I sent: still waiting (and can be withdrawn), or declined. */
export function SentRequest({ item }: { item: RequestItem }) {
  const { run, pending, error } = useRequestAction();
  const declined = item.status === "declined";

  return (
    <li className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Who item={item} />
        {declined ? (
          <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Not this time</span>
        ) : (
          <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => run(() => cancelRequest(item.id))}>
            Withdraw
          </Button>
        )}
      </div>
      {!declined && <p className="mt-3 text-sm text-muted-foreground">Waiting for {item.person.name} to answer…</p>}
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}

export function NoRequests({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed bg-card/60 px-6 py-10 text-center text-sm text-muted-foreground">
      {children}
      <div className="mt-4">
        <ButtonLink href="/companion/discover" variant="outline" size="sm">
          Discover people
        </ButtonLink>
      </div>
    </div>
  );
}
