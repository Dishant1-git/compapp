"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCheckout } from "@/components/payments/use-checkout";
import { startCompanionSubscription } from "@/lib/payments/actions";
import { COMPANION_PLANS } from "@/lib/payments/pricing";
import { formatPrice } from "@/lib/trips/format";
import { cn } from "@/lib/utils";

/**
 * The three Companion subscriptions. Paying for one lets them send requests;
 * `profileId` brings them back to the request they were about to send.
 */
export function SubscriptionCards({ profileId }: { profileId?: string }) {
  const [chosen, setChosen] = useState<string>(COMPANION_PLANS.find((p) => p.popular)?.id ?? COMPANION_PLANS[0].id);
  const { pay, pending, error } = useCheckout();
  const plan = COMPANION_PLANS.find((p) => p.id === chosen)!;

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-3">
        {COMPANION_PLANS.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              aria-pressed={chosen === p.id}
              onClick={() => setChosen(p.id)}
              className={cn(
                "relative flex w-full flex-col rounded-xl border-2 bg-card p-5 text-left transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5",
                chosen === p.id ? "border-primary shadow-[0_18px_40px_-22px_var(--primary)]" : "border-border",
              )}
            >
              {p.popular && (
                <span className="eyebrow absolute -top-2.5 left-5 rounded-full bg-primary px-2.5 py-1 text-primary-foreground">
                  Most loved
                </span>
              )}
              <span className="text-sm font-medium text-muted-foreground">{p.months} months</span>
              <span className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{formatPrice(p.price)}</span>
              <span className="mt-1 text-sm text-muted-foreground">
                {formatPrice(Math.round(p.price / p.months))} per month
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Button
        type="button"
        size="lg"
        fullWidth
        className="mt-6"
        disabled={pending}
        onClick={() => pay(() => startCompanionSubscription(plan.id, profileId))}
      >
        {pending ? "Opening payment…" : `Subscribe for ${formatPrice(plan.price)}`}
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">One-time payment. It doesn&apos;t renew by itself.</p>
      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
