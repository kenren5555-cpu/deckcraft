// Loading skeleton for /app (workspace — decks list)
export default function AppLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      {/* Title skeleton */}
      <div className="mb-6">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-2 h-5 w-72 animate-pulse rounded-lg bg-slate-100" />
      </div>

      {/* Account bar skeleton */}
      <div className="mb-10 h-12 animate-pulse rounded-xl bg-slate-100" />

      {/* Deck cards skeleton */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <li key={i} className="h-36 animate-pulse rounded-xl bg-slate-100" />
        ))}
      </ul>
    </div>
  );
}
