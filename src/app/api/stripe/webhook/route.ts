import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import {
  createSupabaseAdminClient,
  type SupabaseAdminClient,
} from "@/lib/supabase/admin";

// Stripe 订阅事件入口(plan 的权威来源)。
// - 用 raw body + 签名验签(防伪造);用 admin(secret key)绕过 RLS 写 users.plan。
// - 升级:checkout 完成 / 订阅 active → plan='paid';取消 / 失效 → plan='free'。
// 部署:在 Stripe 后台把本路由设为 webhook 端点,监听 checkout.session.completed
//       与 customer.subscription.*,把签名密钥填进 STRIPE_WEBHOOK_SECRET。
export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });
  }

  const stripe = getStripe();
  const body = await request.text(); // 必须用原始字符串验签,不能先 JSON 解析。

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, secret);
  } catch (error) {
    console.error("Stripe signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id ?? session.metadata?.user_id ?? null;
        const customer = idOf(session.customer);
        const subscription = idOf(session.subscription);
        if (userId) {
          await admin
            .from("users")
            .update({
              plan: "paid",
              stripe_customer_id: customer,
              stripe_subscription_id: subscription,
            })
            .eq("id", userId);
        } else if (customer) {
          await admin
            .from("users")
            .update({ plan: "paid", stripe_subscription_id: subscription })
            .eq("stripe_customer_id", customer);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const active = sub.status === "active" || sub.status === "trialing";
        await setPlanForSubscription(admin, sub, active ? "paid" : "free");
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await setPlanForSubscription(admin, sub, "free");
        break;
      }

      default:
        // 其余事件忽略。
        break;
    }
  } catch (error) {
    // 返回 500 让 Stripe 重试(事件处理需幂等;本处都是按 id 覆盖写,天然幂等)。
    console.error(`Error handling Stripe event ${event.type}:`, error);
    return NextResponse.json({ error: "Handler error." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

// 字符串 id 或展开对象 → id 字符串。
function idOf(
  ref: string | { id: string } | null | undefined,
): string | null {
  if (!ref) return null;
  return typeof ref === "string" ? ref : ref.id;
}

// 按订阅事件解析归属用户并更新 plan:优先 metadata.user_id,回退到 customer id 匹配。
async function setPlanForSubscription(
  admin: SupabaseAdminClient,
  sub: Stripe.Subscription,
  plan: "free" | "paid",
): Promise<void> {
  const userId = sub.metadata?.user_id;
  if (userId) {
    await admin
      .from("users")
      .update({ plan, stripe_subscription_id: sub.id })
      .eq("id", userId);
    return;
  }
  const customer = idOf(sub.customer);
  if (customer) {
    await admin
      .from("users")
      .update({ plan, stripe_subscription_id: sub.id })
      .eq("stripe_customer_id", customer);
  }
}
