import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
import { getCurrentLocale, getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const { login } = getDictionary(locale);
  return { title: login.metaTitle };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;
  const locale = await getCurrentLocale();
  const { login } = getDictionary(locale);
  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <div className="text-center">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
          {login.title}
        </h1>
        <p className="mt-2 text-slate-600">{login.subtitle}</p>
      </div>

      <LoginForm
        redirectTo={typeof redirect === "string" ? redirect : "/app"}
        labels={login}
      />
    </div>
  );
}
