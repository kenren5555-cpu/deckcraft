import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { ManageBillingButton } from "@/components/billing/ManageBillingButton";

export const metadata: Metadata = {
  title: "Pricing",
};

const freeFeatures = [
  "A few decks every month",
  "AI-generated structure",
  "Inline editing",
  "Export with a DeckCraft watermark",
];

const proFeatures = [
  "Unlimited decks",
  "No watermark",
  "All visual themes",
  "Brand colors and logo",
  "Priority generation",
];

const PRIMARY_CTA =
  "mt-8 block w-full rounded-xl bg-accent px-5 py-3 text-center font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY_CTA =
  "mt-8 block rounded-xl border border-slate-300 px-5 py-3 text-center font-medium text-ink transition-colors hover:bg-surface";

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { checkout } = await searchParams;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let plan = "free";
  if (user) {
    const { data } = await supabase
      .from("users")
      .select("plan")
      .eq("id", user.id)
      .maybeSingle();
    plan = data?.plan ?? "free";
  }
  const isPaid = plan === "paid";

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="max-w-2xl">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Simple pricing for client-ready work
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Start free. Upgrade when you are ready to remove the watermark and
          unlock unlimited decks.
        </p>
      </div>

      {checkout === "cancel" && (
        <p className="mt-8 rounded-xl border border-slate-200 bg-surface px-4 py-3 text-sm text-slate-600">
          Checkout canceled — no charge was made. You can upgrade whenever you
          are ready.
        </p>
      )}

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {/* Free */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h2 className="text-lg font-semibold text-ink">Free</h2>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold text-ink">$0</span>
            <span className="text-slate-500">to get started</span>
          </div>
          <ul className="mt-6 space-y-3 text-slate-600">
            {freeFeatures.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden className="text-accent">
                  —
                </span>
                {feature}
              </li>
            ))}
          </ul>
          <Link href="/app/new" className={SECONDARY_CTA}>
            Start for free
          </Link>
        </div>

        {/* Pro */}
        <div className="rounded-2xl border border-accent bg-white p-8 shadow-sm ring-1 ring-accent/20">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Pro</h2>
            {isPaid && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                Current plan
              </span>
            )}
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold text-ink">$19</span>
            <span className="text-slate-500">per month</span>
          </div>
          <ul className="mt-6 space-y-3 text-slate-600">
            {proFeatures.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden className="text-accent">
                  —
                </span>
                {feature}
              </li>
            ))}
          </ul>
          {isPaid ? (
            <ManageBillingButton className={PRIMARY_CTA} />
          ) : (
            <UpgradeButton authed={!!user} className={PRIMARY_CTA} />
          )}
        </div>
      </div>

      <p className="mt-8 text-sm text-slate-500">
        Secure payments by Stripe. Cancel anytime from the billing portal.
      </p>
    </div>
  );
}
