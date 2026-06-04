import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/70 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {"©"} {new Date().getFullYear()} DeckCraft. Decks built for
          consultants.
        </p>
        <div className="flex gap-5">
          <Link href="/pricing" className="transition-colors hover:text-ink">
            Pricing
          </Link>
          <Link href="/app" className="transition-colors hover:text-ink">
            Workspace
          </Link>
        </div>
      </div>
    </footer>
  );
}
