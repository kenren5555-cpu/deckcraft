import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";
import { FREE_MONTHLY_QUOTA } from "@/lib/quota";
import { ManageBillingButton } from "@/components/billing/ManageBillingButton";
import { getCurrentLocale, getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const { workspace } = getDictionary(locale);
  return { title: workspace.metaTitle };
}

type DeckRow = {
  id: string;
  title: string;
  theme: string;
  updated_at: string;
};

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { checkout } = await searchParams;
  const locale = await getCurrentLocale();
  const { workspace, billing } = getDictionary(locale);
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: decksData } = await supabase
    .from("decks")
    .select("id, title, theme, updated_at")
    .order("updated_at", { ascending: false });
  const decks = (decksData ?? []) as DeckRow[];

  const { data: profile } = await supabase
    .from("users")
    .select("plan, monthly_quota_used")
    .eq("id", user?.id ?? "")
    .maybeSingle();
  const plan = profile?.plan ?? "free";
  const used = profile?.monthly_quota_used ?? 0;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
            {workspace.title}
          </h1>
          <p className="mt-2 text-slate-600">{workspace.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/app/brand"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-medium text-ink transition-colors hover:bg-surface"
          >
            {workspace.brandKit}
          </Link>
          <Link
            href="/app/new"
            className="rounded-xl bg-accent px-5 py-2.5 font-medium text-white transition-colors hover:bg-accent-strong"
          >
            {workspace.newDeck}
          </Link>
        </div>
      </div>

      {checkout === "success" && (
        <p className="mt-6 rounded-xl border border-accent/30 bg-accent/5 px-5 py-3 text-sm text-ink">
          <span className="font-medium">{workspace.checkoutThanks}</span>{" "}
          {workspace.checkoutBody}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-surface px-5 py-3 text-sm">
        <div className="text-slate-600">
          {workspace.signedInAs}{" "}
          <span className="font-medium text-ink">{user?.email}</span>
          <span className="mx-2 text-slate-300">·</span>
          {plan === "paid" ? (
            <span className="font-medium text-accent">
              {workspace.paidUnlimited}
            </span>
          ) : (
            <span>
              {workspace.free} ·{" "}
              <span className="font-medium text-ink">
                {used}/{FREE_MONTHLY_QUOTA}
              </span>{" "}
              {workspace.decksThisMonth}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {plan === "paid" ? (
            <ManageBillingButton
              className="rounded-lg px-3 py-1.5 font-medium text-slate-600 transition-colors hover:bg-white hover:text-ink disabled:opacity-60"
              labels={billing}
            >
              {billing.manageBilling}
            </ManageBillingButton>
          ) : (
            <Link
              href="/pricing"
              className="rounded-lg px-3 py-1.5 font-medium text-accent transition-colors hover:bg-white"
            >
              {workspace.upgradeToPro}
            </Link>
          )}
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg px-3 py-1.5 font-medium text-slate-600 transition-colors hover:bg-white hover:text-ink"
            >
              {workspace.signOut}
            </button>
          </form>
        </div>
      </div>

      {decks.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-surface px-8 py-16 text-center">
          <h2 className="text-lg font-semibold text-ink">{workspace.noDecks}</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-600">
            {workspace.noDecksBody}
          </p>
          <Link
            href="/app/new"
            className="mt-6 inline-block rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-medium text-ink transition-colors hover:bg-surface"
          >
            {workspace.createFirst}
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <li key={deck.id}>
              <Link
                href={`/app/deck/${deck.id}`}
                className="group block h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-accent/40 hover:shadow"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                  {deck.theme}
                </p>
                <h3 className="mt-1 line-clamp-2 font-serif text-lg font-semibold text-ink">
                  {deck.title}
                </h3>
                <p className="mt-3 text-xs text-slate-400">
                  {workspace.updated}{" "}
                  {new Date(deck.updated_at).toLocaleDateString(workspace.dateLocale, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
