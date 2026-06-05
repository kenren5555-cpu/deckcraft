"use client";

import { useState } from "react";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { NavLabels } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";

export function Nav({
  locale,
  labels,
}: {
  locale: Locale;
  labels: NavLabels;
}) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/app", label: labels.workspace },
    { href: "/pricing", label: labels.pricing },
    { href: "/login", label: labels.signIn },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span
            aria-hidden
            className="inline-block h-6 w-6 rounded-md bg-ink"
          />
          <span className="font-serif text-lg font-semibold tracking-tight text-ink">
            DeckCraft
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 text-sm sm:flex">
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
            {labels.newDeck}
          </Link>
          <LanguageSwitcher locale={locale} label={labels.language} />
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center rounded-lg p-2 text-slate-600 transition-colors hover:bg-surface sm:hidden"
          aria-label={open ? labels.closeMenu : labels.openMenu}
          aria-expanded={open}
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {open && (
        <nav className="border-t border-slate-200 bg-white px-6 pb-4 pt-2 sm:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-surface hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/app/new"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-lg bg-accent px-4 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-accent-strong"
            >
              {labels.newDeck}
            </Link>
            <div className="pt-2">
              <LanguageSwitcher
                locale={locale}
                label={labels.language}
                onChange={() => setOpen(false)}
              />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
