import Link from "next/link";

const links = [
  { href: "/app", label: "Workspace" },
  { href: "/pricing", label: "Pricing" },
  { href: "/login", label: "Sign in" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="inline-block h-6 w-6 rounded-md bg-ink"
          />
          <span className="font-serif text-lg font-semibold tracking-tight text-ink">
            DeckCraft
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-slate-600 transition-colors hover:bg-surface hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/app/new"
            className="ml-2 rounded-lg bg-accent px-4 py-2 font-medium text-white transition-colors hover:bg-accent-strong"
          >
            New deck
          </Link>
        </nav>
      </div>
    </header>
  );
}
