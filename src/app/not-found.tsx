import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="font-serif text-6xl font-semibold tracking-tight text-slate-300">
        404
      </p>
      <h1 className="mt-4 font-serif text-2xl font-semibold text-ink">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-slate-600">
        The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-accent px-5 py-2.5 font-medium text-white transition-colors hover:bg-accent-strong"
        >
          Home
        </Link>
        <Link
          href="/app"
          className="rounded-xl border border-slate-300 px-5 py-2.5 font-medium text-ink transition-colors hover:bg-surface"
        >
          Workspace
        </Link>
      </div>
    </div>
  );
}
