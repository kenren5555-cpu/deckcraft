import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PrintDeck } from "@/components/PrintDeck";
import { brandCssVars, getBrandSettings } from "@/lib/brand";
import type { Deck } from "@/types/deck";

export const metadata: Metadata = {
  title: "Print",
};

// 打印视图:按 id 读库(RLS 仅本人可见;非本人 / 不存在 → notFound)。
// 免费版加水印(plan 读自本人 profile,与 .pptx 导出口径一致)。
// Next 16:params 是 Promise,必须 await。
export default async function DeckPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("decks")
    .select("id, deck_json")
    .eq("id", id)
    .single();
  if (error || !data) notFound();

  const { data: profile } = await supabase
    .from("users")
    .select("plan")
    .eq("id", user?.id ?? "")
    .maybeSingle();
  const watermark = (profile?.plan ?? "free") !== "paid";

  const brand = user ? await getBrandSettings(supabase, user.id) : null;

  return (
    <PrintDeck
      deck={data.deck_json as Deck}
      deckId={data.id}
      watermark={watermark}
      brandVars={brandCssVars(brand)}
      logoUrl={brand?.logoUrl ?? null}
      businessName={brand?.businessName ?? null}
    />
  );
}
