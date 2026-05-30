import { NextResponse } from "next/server";

// 占位路由。Phase 6 实现:接收 Stripe 订阅事件,更新 plan 与额度。
export async function POST() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "Stripe webhook is implemented in Phase 6.",
    },
    { status: 501 },
  );
}
