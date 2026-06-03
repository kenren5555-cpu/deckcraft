import { createSupabaseAdminClient } from "@/lib/supabase/admin";

// 免费版每月可生成的 deck 数。付费版不限。改这里即可调整。
export const FREE_MONTHLY_QUOTA = 5;

export class QuotaError extends Error {
  constructor(
    readonly used: number,
    readonly limit: number,
  ) {
    super("Monthly free quota reached.");
    this.name = "QuotaError";
  }
}

function currentPeriod(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

// 校验配额(必要时跨月重置)。免费版已达上限则抛 QuotaError。
// 此处不自增 —— 生成成功后再调 consumeQuota,避免生成失败也扣额度。
// 全程用 admin(secret key)客户端,绕过 RLS,作为服务端权威判定。
export async function assertQuota(userId: string): Promise<{ used: number; plan: string }> {
  const admin = createSupabaseAdminClient();
  const period = currentPeriod();

  const { data } = await admin
    .from("users")
    .select("plan, monthly_quota_used, quota_period")
    .eq("id", userId)
    .single();

  if (!data) {
    // profile 行理应由触发器创建;兜底补一条,放行。
    await admin.from("users").upsert({ id: userId }, { onConflict: "id" });
    return { used: 0, plan: "free" };
  }

  const plan = data.plan ?? "free";
  let used = data.monthly_quota_used ?? 0;
  if (data.quota_period !== period) {
    used = 0;
    await admin
      .from("users")
      .update({ monthly_quota_used: 0, quota_period: period })
      .eq("id", userId);
  }

  if (plan !== "paid" && used >= FREE_MONTHLY_QUOTA) {
    throw new QuotaError(used, FREE_MONTHLY_QUOTA);
  }
  return { used, plan };
}

// 生成成功后调用:把当月用量 +1(MVP 读后写;高并发下有轻微竞态,可接受)。
export async function consumeQuota(userId: string): Promise<void> {
  const admin = createSupabaseAdminClient();
  const period = currentPeriod();

  const { data } = await admin
    .from("users")
    .select("monthly_quota_used, quota_period")
    .eq("id", userId)
    .single();

  const base = data && data.quota_period === period ? (data.monthly_quota_used ?? 0) : 0;
  await admin
    .from("users")
    .update({ monthly_quota_used: base + 1, quota_period: period })
    .eq("id", userId);
}
