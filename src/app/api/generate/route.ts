import { NextResponse } from "next/server";
import { DeckGenerationError, generateDeck } from "@/lib/llm";

// Anthropic SDK 需要 Node 运行时(非 Edge)。
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { content, deckType, tone } = (body ?? {}) as {
    content?: unknown;
    deckType?: unknown;
    tone?: unknown;
  };

  if (typeof content !== "string" || content.trim().length < 20) {
    return NextResponse.json(
      { error: "Please paste more source content (at least a short paragraph)." },
      { status: 400 },
    );
  }

  // 额度校验留待 Phase 4(接入 Supabase 与 users.monthly_quota_used 后实现)。

  try {
    const deck = await generateDeck({
      content,
      deckType: typeof deckType === "string" ? deckType : undefined,
      tone: typeof tone === "string" ? tone : undefined,
    });
    return NextResponse.json({ deck });
  } catch (error) {
    if (error instanceof DeckGenerationError) {
      const status =
        error.code === "missing_api_key"
          ? 503
          : error.code === "empty_input"
            ? 400
            : 502;
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status },
      );
    }
    console.error("Unexpected error in /api/generate:", error);
    return NextResponse.json(
      { error: "Something went wrong while generating the deck." },
      { status: 500 },
    );
  }
}
