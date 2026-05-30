import { NextResponse } from "next/server";

// 占位路由。Phase 2 实现:校验额度 → 调用 src/lib/llm.ts 的 generateDeck()
// → 返回符合 Deck schema 的 JSON。
export async function POST() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "Deck generation is implemented in Phase 2.",
    },
    { status: 501 },
  );
}
