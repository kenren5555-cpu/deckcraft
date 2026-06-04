import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getOrCreateCustomer,
  getStripe,
  isBillingConfigured,
  PRO_PRICE_ID,
  siteOrigin,
} from "@/lib/stripe";

// 创建 Stripe Checkout(订阅模式)会话,返回托管支付页 URL,前端跳转。
// 升级生效(plan→paid)由 webhook 权威落库,不在此处乐观更新。
export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to upgrade.", code: "unauthenticated" },
      { status: 401 },
    );
  }
  if (!isBillingConfigured()) {
    return NextResponse.json(
      { error: "Billing is not configured yet.", code: "billing_unconfigured" },
      { status: 503 },
    );
  }

  try {
    const stripe = getStripe();
    const admin = createSupabaseAdminClient();
    const customerId = await getOrCreateCustomer(admin, {
      userId: user.id,
      email: user.email,
    });
    const origin = siteOrigin(request);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: PRO_PRICE_ID, quantity: 1 }],
      client_reference_id: user.id,
      // 让后续 subscription.* 事件也能回溯到用户(webhook 优先读此 metadata)。
      subscription_data: { metadata: { user_id: user.id } },
      allow_promotion_codes: true,
      success_url: `${origin}/app?checkout=success`,
      cancel_url: `${origin}/pricing?checkout=cancel`,
    });

    if (!session.url) {
      return NextResponse.json({ error: "Could not start checkout." }, { status: 502 });
    }
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout failed:", error);
    return NextResponse.json(
      { error: "Could not start checkout. Please try again." },
      { status: 502 },
    );
  }
}
