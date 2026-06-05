import Stripe from "stripe";
import type { SupabaseAdminClient } from "@/lib/supabase/admin";
import { normalizeSiteUrl } from "@/lib/site";

// 唯一初始化 Stripe 服务端客户端的地方(类比 llm.ts 的隔离思路)。
// 仅服务端使用:用 secret key,绝不进任何客户端 / NEXT_PUBLIC 代码。
let cached: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Missing STRIPE_SECRET_KEY");
  // 不固定 apiVersion:用账户默认版本即可;本项目只用稳定字段(customer/subscription/session)。
  if (!cached) cached = new Stripe(key);
  return cached;
}

// Pro 订阅价格 id(在 Stripe 后台建 Product + 周期性 Price 后填入 .env.local)。
export const PRO_PRICE_ID = process.env.STRIPE_PRICE_ID ?? "";

// 是否已配置好计费(密钥 + 价格)。未配置时入口给出友好提示,而不是抛错。
export function isBillingConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID);
}

// Checkout / Portal 回跳用的站点根地址:优先显式配置,其次请求来源,最后从 URL 推断。
export function siteOrigin(request: Request): string {
  return normalizeSiteUrl(
    process.env.NEXT_PUBLIC_SITE_URL,
    request.headers.get("origin") || new URL(request.url).origin,
  );
}

// 取该用户的 Stripe customer(没有则创建并回写 users)。计费字段属「服务端权威」,
// 用 admin(secret key)写入 —— RLS 不允许前端写 users。
export async function getOrCreateCustomer(
  admin: SupabaseAdminClient,
  params: { userId: string; email?: string | null },
): Promise<string> {
  const stripe = getStripe();

  const { data } = await admin
    .from("users")
    .select("stripe_customer_id")
    .eq("id", params.userId)
    .maybeSingle();
  if (data?.stripe_customer_id) return data.stripe_customer_id as string;

  const customer = await stripe.customers.create({
    email: params.email ?? undefined,
    metadata: { user_id: params.userId },
  });
  await admin
    .from("users")
    .update({ stripe_customer_id: customer.id })
    .eq("id", params.userId);
  return customer.id;
}
