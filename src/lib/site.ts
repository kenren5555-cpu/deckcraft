const DEFAULT_SITE_URL = "https://deckcraft.app";

export function normalizeSiteUrl(
  value: string | null | undefined,
  fallback = DEFAULT_SITE_URL,
): string {
  const trimmed = value?.trim().replace(/\/+$/, "");
  if (!trimmed) return fallback;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function siteUrlFromEnv(fallback = DEFAULT_SITE_URL): string {
  return normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, fallback);
}
