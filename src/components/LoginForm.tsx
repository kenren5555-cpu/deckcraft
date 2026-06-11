"use client";

import { useActionState, useState } from "react";
import { authenticate, type AuthState } from "@/app/login/actions";
import type { LoginLabels } from "@/lib/i18n";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-ink shadow-sm outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20";

export function LoginForm({
  redirectTo,
  labels,
}: {
  redirectTo: string;
  labels: LoginLabels;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    authenticate,
    null,
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="redirect" value={redirectTo} />

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-ink">
          {labels.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@firm.com"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-ink">
          {labels.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
          placeholder="••••••••"
          className={inputClass}
        />
      </div>

      {state?.error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending
          ? labels.working
          : mode === "signin"
            ? labels.signIn
            : labels.createAccount}
      </button>

      <p className="text-center text-sm text-slate-500">
        {mode === "signin" ? labels.newUser : labels.existingUser}
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="font-medium text-accent hover:text-accent-strong"
        >
          {mode === "signin" ? labels.createAccountLink : labels.signInLink}
        </button>
      </p>
    </form>
  );
}
