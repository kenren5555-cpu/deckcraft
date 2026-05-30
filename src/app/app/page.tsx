import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Workspace",
};

export default function WorkspacePage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
            Workspace
          </h1>
          <p className="mt-2 text-slate-600">
            Your decks live here. Start a new one or pick up where you left off.
          </p>
        </div>
        <Link
          href="/app/new"
          className="rounded-xl bg-accent px-5 py-2.5 font-medium text-white transition-colors hover:bg-accent-strong"
        >
          New deck
        </Link>
      </div>

      <div className="mt-12 rounded-xl border border-dashed border-slate-300 bg-surface px-8 py-16 text-center">
        <h2 className="text-lg font-semibold text-ink">No decks yet</h2>
        <p className="mx-auto mt-2 max-w-md text-slate-600">
          Once you generate a deck it will appear here, ready to revisit, edit
          and export.
        </p>
        <Link
          href="/app/new"
          className="mt-6 inline-block rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-medium text-ink transition-colors hover:bg-surface"
        >
          Create your first deck
        </Link>
      </div>
    </div>
  );
}
