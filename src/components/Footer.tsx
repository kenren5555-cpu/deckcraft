import Link from "next/link";
import type { FooterLabels } from "@/lib/i18n";

export function Footer({ labels }: { labels: FooterLabels }) {
  return (
    <footer className="border-t border-slate-200/70 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {"©"} {new Date().getFullYear()} DeckCraft. {labels.tagline}
        </p>
        <div className="flex gap-5">
          <Link href="/pricing" className="transition-colors hover:text-ink">
            {labels.pricing}
          </Link>
          <Link href="/app" className="transition-colors hover:text-ink">
            {labels.workspace}
          </Link>
        </div>
      </div>
    </footer>
  );
}
