import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing",
};

const tiers = [
  {
    name: "Free",
    price: "$0",
    cadence: "to get started",
    features: [
      "A few decks every month",
      "AI-generated structure",
      "Inline editing",
      "Export with a DeckCraft watermark",
    ],
    cta: "Start for free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    cadence: "per month",
    features: [
      "Unlimited decks",
      "No watermark",
      "All visual themes",
      "Brand colors and logo",
      "Priority generation",
    ],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="max-w-2xl">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Simple pricing for client-ready work
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Start free. Upgrade when you are ready to remove the watermark and
          unlock every theme.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={
              tier.highlighted
                ? "rounded-2xl border border-accent bg-white p-8 shadow-sm ring-1 ring-accent/20"
                : "rounded-2xl border border-slate-200 bg-white p-8"
            }
          >
            <h2 className="text-lg font-semibold text-ink">{tier.name}</h2>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-serif text-4xl font-semibold text-ink">
                {tier.price}
              </span>
              <span className="text-slate-500">{tier.cadence}</span>
            </div>
            <ul className="mt-6 space-y-3 text-slate-600">
              {tier.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span aria-hidden className="text-accent">
                    —
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href="/app/new"
              className={
                tier.highlighted
                  ? "mt-8 block rounded-xl bg-accent px-5 py-3 text-center font-medium text-white transition-colors hover:bg-accent-strong"
                  : "mt-8 block rounded-xl border border-slate-300 px-5 py-3 text-center font-medium text-ink transition-colors hover:bg-surface"
              }
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
