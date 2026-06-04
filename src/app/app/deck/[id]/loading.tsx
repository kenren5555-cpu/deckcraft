// Loading skeleton for /app/deck/[id] (deck editor)
export default function DeckLoading() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      {/* Header skeleton */}
      <div className="mb-10">
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-10 w-96 animate-pulse rounded-lg bg-slate-200" />
      </div>

      {/* Slide skeletons */}
      <div className="space-y-10">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-9 w-full animate-pulse rounded-xl bg-slate-100" />
            <div className="aspect-[16/9] w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
