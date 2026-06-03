import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Deck } from "@/types/deck";

// deck 持久化:行内编辑的自动保存(PATCH)与删除(DELETE)。
// 所有写入受 RLS 约束,并显式按 user_id 过滤,确保只能动自己的 deck。
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthenticated." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const deck = (body as { deck?: Deck })?.deck;
  if (!deck || typeof deck !== "object" || !Array.isArray(deck.slides)) {
    return NextResponse.json({ error: "Missing or invalid deck." }, { status: 400 });
  }

  const { error } = await supabase
    .from("decks")
    .update({ title: deck.title, theme: deck.theme, deck_json: deck })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json({ error: "Could not save the deck." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthenticated." }, { status: 401 });
  }

  const { error } = await supabase
    .from("decks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json({ error: "Could not delete the deck." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
