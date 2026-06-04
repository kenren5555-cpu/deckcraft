import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getBrandSettings } from "@/lib/brand";
import { BrandForm } from "@/components/BrandForm";

export const metadata: Metadata = {
  title: "Brand kit",
};

// 品牌设置页。RLS 守卫由 proxy 处理(/app 未登录 → /login)。
export default async function BrandPage() {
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
            Brand kit
          </h1>
          <p className="mt-2 max-w-xl text-slate-600">
            Make every deck unmistakably yours. Your colors and logo flow into
            the workspace preview, the PDF view and your editable .pptx exports.
          </p>
        </div>
        <Link
          href="/app"
          className="text-sm font-medium text-accent hover:text-accent-strong"
        >
          ← Workspace
        </Link>
      </div>

      <BrandForm initial={brand} />
    </div>
  );
}
