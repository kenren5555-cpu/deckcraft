import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 服务端 Supabase 客户端(读写认证 cookie)。在 Server Component / Route Handler /
// Server Action 中使用,受 RLS 约束、按当前登录用户身份访问。
// Next 16:cookies() 是异步的,必须 await。
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 在 Server Component 中 set cookie 会抛错(只读上下文);
            // 会话刷新由 middleware 负责,这里安全忽略。
          }
        },
      },
    },
  );
}
