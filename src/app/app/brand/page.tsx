import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getBrandSettings } from "@/lib/brand";
import { BrandForm } from "@/components/BrandForm";
import { getCurrentLocale, getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const { brand } = getDictionary(locale);
  return { title: brand.metaTitle };
}

// 品牌设置页。RLS 守卫由 proxy 处理(/app 未登录 → /login)。
export default async function BrandPage() {
  const locale = await getCurrentLocale();
  const { brand: labels } = getDictionary(locale);
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const brand = user ? await getBrandSettings(supabase, user.id) : null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
            {labels.title}
          </h1>
          <p className="mt-2 max-w-xl text-slate-600">{labels.subtitle}</p>
        </div>
        <Link
          href="/app"
          className="text-sm font-medium text-accent hover:text-accent-strong"
        >
          {labels.back}
        </Link>
      </div>

      <BrandForm initial={brand} labels={labels} />
    </div>
  );
}
