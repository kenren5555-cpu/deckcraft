import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { ManageBillingButton } from "@/components/billing/ManageBillingButton";
import { getCurrentLocale, getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const { pricing } = getDictionary(locale);
  return { title: pricing.metaTitle };
}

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
  const locale = await getCurrentLocale();
  const { pricing, billing } = getDictionary(locale);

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
          {pricing.title}
        </h1>
        <p className="mt-3 text-lg text-slate-600">{pricing.subtitle}</p>
      </div>

      {checkout === "cancel" && (
        <p className="mt-8 rounded-xl border border-slate-200 bg-surface px-4 py-3 text-sm text-slate-600">
          {pricing.checkoutCancel}
        </p>
      )}

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {/* Free */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h2 className="text-lg font-semibold text-ink">{pricing.free}</h2>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold text-ink">
              {pricing.freePrice}
            </span>
            <span className="text-slate-500">{pricing.freeUnit}</span>
          </div>
          <ul className="mt-6 space-y-3 text-slate-600">
            {pricing.freeFeatures.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden className="text-accent">
                  —
                </span>
                {feature}
              </li>
            ))}
          </ul>
          <Link href="/app/new" className={SECONDARY_CTA}>
            {pricing.freeCta}
          </Link>
        </div>

        {/* Pro */}
        <div className="rounded-2xl border border-accent bg-white p-8 shadow-sm ring-1 ring-accent/20">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">{pricing.pro}</h2>
            {isPaid && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                {pricing.currentPlan}
              </span>
            )}
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold text-ink">
              {pricing.proPrice}
            </span>
            <span className="text-slate-500">{pricing.proUnit}</span>
          </div>
          <ul className="mt-6 space-y-3 text-slate-600">
            {pricing.proFeatures.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden className="text-accent">
                  —
                </span>
                {feature}
              </li>
            ))}
          </ul>
          {isPaid ? (
            <ManageBillingButton className={PRIMARY_CTA} labels={billing} />
          ) : (
            <UpgradeButton
              authed={!!user}
              className={PRIMARY_CTA}
              labels={billing}
            />
          )}
        </div>
      </div>

      <p className="mt-8 text-sm text-slate-500">{pricing.stripeNote}</p>
    </div>
  );
}
