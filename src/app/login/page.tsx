import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <div className="text-center">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
          Welcome to DeckCraft
        </h1>
        <p className="mt-2 text-slate-600">
          Sign in to generate, edit and save client-ready decks.
        </p>
      </div>

      <LoginForm redirectTo={typeof redirect === "string" ? redirect : "/app"} />
    </div>
  );
}
