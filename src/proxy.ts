import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Next 16:中间件约定已更名为 proxy(放在 src/ 下,与 app 同级)。
// 每次请求刷新 Supabase 会话,并守卫 /app(未登录 → /login)。
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // 跳过静态资源与图片;其余请求都过 proxy 以刷新会话 / 守卫 /app。
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
