import { NextResponse } from "next/server";
import { DeckGenerationError, generateDeck } from "@/lib/llm";
import { parseLocale, type Locale } from "@/lib/locales";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertQuota, consumeQuota, FREE_MONTHLY_QUOTA, QuotaError } from "@/lib/quota";

// Anthropic SDK 需要 Node 运行时(非 Edge)。
export const runtime = "nodejs";
export const maxDuration = 60;

const OUTPUT_LANGUAGES: Record<Locale, string> = {
  en: "English",
  zh: "Simplified Chinese",
  ja: "Japanese",
  ko: "Korean",
};

export async function POST(request: Request) {
  // 1) 认证:必须登录。
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to generate decks.", code: "unauthenticated" },
      { status: 401 },
    );
  }

  // 2) 入参校验。
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const { content, deckType, tone, locale } = (body ?? {}) as {
    content?: unknown;
    deckType?: unknown;
    tone?: unknown;
    locale?: unknown;
  };
  if (typeof content !== "string" || content.trim().length < 20) {
    return NextResponse.json(
      { error: "Please paste more source content (at least a short paragraph)." },
      { status: 400 },
    );
  }

  // 3) 额度(免费版上限);超限拦截并引导升级。
  try {
    await assertQuota(user.id);
  } catch (error) {
    if (error instanceof QuotaError) {
      return NextResponse.json(
        {
          error: `You've used all ${FREE_MONTHLY_QUOTA} free decks this month. Upgrade for unlimited decks.`,
          code: "quota_exceeded",
        },
        { status: 402 },
      );
    }
    throw error;
  }

  // 4) 生成。
  let deck;
  try {
    deck = await generateDeck({
      content,
      deckType: typeof deckType === "string" ? deckType : undefined,
      tone: typeof tone === "string" ? tone : undefined,
      outputLanguage:
        OUTPUT_LANGUAGES[parseLocale(typeof locale === "string" ? locale : undefined)],
    });
  } catch (error) {
    if (error instanceof DeckGenerationError) {
      const status =
        error.code === "missing_api_key"
          ? 503
          : error.code === "empty_input"
            ? 400
            : 502;
      return NextResponse.json({ error: error.message, code: error.code }, { status });
    }
    console.error("Unexpected error in /api/generate:", error);
    return NextResponse.json(
      { error: "Something went wrong while generating the deck." },
      { status: 500 },
    );
  }

  // 5) 存库(RLS:仅本人可插入)。
  const { data: row, error: dbError } = await supabase
    .from("decks")
    .insert({
      user_id: user.id,
      title: deck.title,
      source_content: content,
      deck_json: deck,
      theme: deck.theme,
    })
    .select("id")
    .single();
  if (dbError || !row) {
    console.error("Failed to save deck:", dbError);
    return NextResponse.json(
      { error: "The deck was generated but could not be saved. Please try again." },
      { status: 500 },
    );
  }

  // 6) 生成成功才扣额度,返回 deck 的 DB id。
  await consumeQuota(user.id);
  return NextResponse.json({ id: row.id, deck });
}
