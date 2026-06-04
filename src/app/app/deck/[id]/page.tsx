import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DeckWorkspace } from "@/components/DeckWorkspace";
import { brandCssVars, getBrandSettings } from "@/lib/brand";
import type { Deck } from "@/types/deck";

export const metadata: Metadata = {
  title: "Deck",
};

// 从数据库按 id 读取 deck(RLS 保证仅本人可见;非本人 / 不存在 → notFound)。
// Next 16:params 是 Promise,必须 await。
export default async function DeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("decks")
    .select("id, deck_json")
    .eq("id", id)
    .single();

  if (error || !data) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const brand = user ? await getBrandSettings(supabase, user.id) : null;

  return (
    <DeckWorkspace
      id={data.id}
      initialDeck={data.deck_json as Deck}
      brandVars={brandCssVars(brand)}
    />
  );
}
