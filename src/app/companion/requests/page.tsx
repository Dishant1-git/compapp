import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { IncomingRequest, NoRequests, SentRequest } from "@/components/companion/request-list";
import { requireUser } from "@/lib/auth/dal";
import { companionBadges } from "@/lib/companion/badges";
import { getRequests } from "@/lib/companion/connections";

export const metadata: Metadata = {
  title: "Requests",
};

export default async function RequestsPage({ searchParams }: PageProps<"/companion/requests">) {
  const viewer = await requireUser("/companion/requests");
  // Only people with a live profile take part in requests.
  if (!(await companionBadges(viewer.id))) redirect("/companion/join");
  const [{ incoming, sent }, { sent: justSent }] = await Promise.all([getRequests(viewer.id), searchParams]);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
      <p className="reveal eyebrow text-highlight">Requests</p>
      <h1 className="reveal mt-3 text-5xl leading-none font-medium tracking-tight">
        Who&apos;d like <em>to talk.</em>
      </h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Nobody can message you until you say yes. Take your time.
      </p>

      {justSent && (
        <p role="status" className="reveal mt-6 rounded-xl bg-accent px-4 py-3 text-sm">
          <span aria-hidden>💌</span> Request sent. We&apos;ll let you know when they answer.
        </p>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-medium">
          For you {incoming.length > 0 && <span className="text-muted-foreground">({incoming.length})</span>}
        </h2>
        {incoming.length ? (
          <ul className="mt-4 space-y-4">
            {incoming.map((item) => (
              <IncomingRequest key={item.id} item={item} />
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <NoRequests>No new requests right now.</NoRequests>
          </div>
        )}
      </section>

      {sent.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-medium">You asked</h2>
          <ul className="mt-4 space-y-3">
            {sent.map((item) => (
              <SentRequest key={item.id} item={item} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
