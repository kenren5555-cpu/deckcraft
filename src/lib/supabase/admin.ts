import { createClient } from "@supabase/supabase-js";

// 服务端管理客户端:使用 secret key,绕过 RLS。
// 仅用于额度等「服务端权威」操作(客户端不能信任的写入)。
// 绝不在任何客户端组件 / 带 NEXT_PUBLIC 的代码里引入。
export function createSupabaseAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

// 供权威写入(配额、计费)的辅助函数复用此类型。
export type SupabaseAdminClient = ReturnType<typeof createSupabaseAdminClient>;
