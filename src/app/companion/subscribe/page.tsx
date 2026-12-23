import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RequestForm } from "@/components/companion/request-form";
import { SubscriptionCards } from "@/components/companion/subscription-cards";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/dal";
import { getRequestPage } from "@/lib/companion/queries";
import { formatDate } from "@/lib/trips/format";

export const metadata: Metadata = {
  title: "Send a request",
};

/**
 * Where Request leads: `?to=` is the profile the request is for. Without a
 * subscription they pick a plan first, then come straight back here.
 */
export default async function SubscribePage({ searchParams }: PageProps<"/companion/subscribe">) {
  const { to } = await searchParams;
  const profileId = typeof to === "string" ? to : "";
  const viewer = await requireUser(`/companion/subscribe${profileId ? `?to=${encodeURIComponent(profileId)}` : ""}`);
  const page = await getRequestPage(viewer.id, profileId);
  if (!page) redirect("/companion/discover");
  const { name, photoUrl, subscribedUntil, existing } = page;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <div className="flex items-center gap-4">
        {photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- private, auth-gated image
          <img src={photoUrl} alt="" className="size-16 shrink-0 rounded-full object-cover ring-4 ring-accent" />
        )}
        <div>
          <p className="reveal eyebrow text-highlight">{existing ? "Your request" : subscribedUntil ? "Almost there" : "Subscription"}</p>
          <h1 className="reveal mt-2 text-4xl leading-none font-medium tracking-tight sm:text-5xl">
            {existing ? (
              <>
                You and <em>{name}.</em>
              </>
            ) : (
              <>
                Ask <em>{name}</em> to chat.
              </>
            )}
          </h1>
        </div>
      </div>

      <div className="mt-8">
        {existing ? (
          <ExistingRequest name={name} {...existing} />
        ) : subscribedUntil ? (
          <div className="mx-auto max-w-md">
            <RequestForm profileId={profileId} name={name} />
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Your subscription is active until {formatDate(subscribedUntil)}.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-6 leading-relaxed text-muted-foreground">
              Pick a subscription to send requests. You&apos;ll come straight back here to write to {name}.
            </p>
            <SubscriptionCards profileId={profileId} />
          </>
        )}
      </div>

      <p className="mt-8 text-sm">
        <Link href="/companion/discover" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Back to profiles
        </Link>
      </p>
    </div>
  );
}

/** They already have a connection: say where it stands instead of offering a second request. */
function ExistingRequest({ id, status, sentByMe, name }: { id: string; status: string; sentByMe: boolean; name: string }) {
  if (status === "accepted") {
    return (
      <div className="rounded-xl border bg-card p-6 text-center">
        <p className="text-lg font-medium">You&apos;re connected 💞</p>
        <ButtonLink href={`/companion/chats/${id}`} size="lg" className="mt-4">
          Open your chat
        </ButtonLink>
      </div>
    );
  }
  const text =
    status === "declined"
      ? `${name} isn't looking to chat right now.`
      : sentByMe
        ? `Your request is waiting for ${name}'s answer.`
        : `${name} has sent you a request.`;
  return (
    <div className="rounded-xl border bg-card p-6 text-center">
      <p className="text-lg font-medium">{text}</p>
      <ButtonLink href="/companion/requests" variant="outline" size="lg" className="mt-4">
        See your requests
      </ButtonLink>
    </div>
  );
}
