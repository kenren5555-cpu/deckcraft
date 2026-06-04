"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App route error:", error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="font-serif text-5xl font-semibold tracking-tight text-slate-300">
        Something went wrong
      </p>
      <h1 className="mt-4 font-serif text-xl font-semibold text-ink">
        An unexpected error occurred
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        {error.message || "Please try again, or return to the workspace."}
      </p>
      <div className="mt-8 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-xl bg-accent px-5 py-2.5 font-medium text-white transition-colors hover:bg-accent-strong"
        >
          Try again
        </button>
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
