import { NextResponse } from "next/server";

// 占位路由。Phase 5 实现:用 pptxgenjs 由 Deck JSON 生成可编辑的 .pptx。
export async function POST() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "PPTX export is implemented in Phase 5.",
    },
    { status: 501 },
  );
}
