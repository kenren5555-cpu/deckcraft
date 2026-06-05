"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  LOCALE_COOKIE,
  LOCALE_LABELS,
  LOCALES,
  type Locale,
} from "@/lib/locales";

export function LanguageSwitcher({
  locale,
  label,
  onChange,
}: {
  locale: Locale;
  label: string;
  onChange?: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-600">
      <span className="sr-only">{label}</span>
      <span aria-hidden className="text-xs font-semibold uppercase text-slate-400">
        Aa
      </span>
      <select
        aria-label={label}
        value={locale}
        disabled={pending}
        onChange={(event) => {
          const nextLocale = event.target.value as Locale;
          document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
          onChange?.();
          startTransition(() => {
            router.refresh();
          });
        }}
        className="bg-transparent text-sm font-medium text-ink outline-none disabled:opacity-60"
      >
        {LOCALES.map((option) => (
          <option key={option} value={option}>
            {LOCALE_LABELS[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
