"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { sendRequest } from "@/lib/companion/connection-actions";

const MAX_NOTE = 200;

/** Ask someone for permission to chat, with an optional short hello. */
export function RequestForm({ profileId, name }: { profileId: string; name: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(undefined);
    startTransition(async () => {
      const result = await sendRequest(profileId, note).catch(() => null);
      if (result?.ok) router.push("/companion/requests?sent=1");
      else setError(result?.error ?? "Couldn't send your request. Try again.");
    });
  }

  return (
    <form onSubmit={submit} className="rounded-xl border bg-card p-5 sm:p-6">
      <label htmlFor="request-note" className="text-sm font-medium">
        Say hello to {name} <span className="font-normal text-muted-foreground">(optional)</span>
      </label>
      <textarea
        id="request-note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={MAX_NOTE}
        rows={3}
        placeholder={`Hi ${name}! I love that you're into…`}
        className="mt-2 w-full resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      />
      <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums">
        {note.length}/{MAX_NOTE}
      </p>
      <Button type="submit" size="lg" fullWidth className="mt-3" disabled={pending}>
        <span aria-hidden>💌</span> {pending ? "Sending…" : "Send request"}
      </Button>
      <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
        {name} decides whether to chat. You can only message each other once they say yes.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
