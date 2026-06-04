import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeHexColor, sanitizeUrl } from "@/lib/brand";

// 保存品牌设置(brand_settings 与用户 1:1)。RLS:仅本人可 upsert。
export const runtime = "nodejs";

export async function PUT(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const b = (body ?? {}) as Record<string, unknown>;

  const businessName =
    typeof b.businessName === "string" ? b.businessName.trim().slice(0, 120) : "";
  const primaryColor = sanitizeHexColor(b.primaryColor);
  const secondaryColor = sanitizeHexColor(b.secondaryColor);
  const logoUrl = sanitizeUrl(b.logoUrl);

  // 提供了值但格式非法 → 明确报错,而不是静默丢弃。空字符串视为「清空」。
  if (b.primaryColor && !primaryColor) {
    return NextResponse.json(
      { error: "Primary color must be a hex value like #4F46E5." },
      { status: 400 },
    );
  }
  if (b.secondaryColor && !secondaryColor) {
    return NextResponse.json(
      { error: "Secondary color must be a hex value like #4338CA." },
      { status: 400 },
    );
  }
  if (b.logoUrl && !logoUrl) {
    return NextResponse.json(
      { error: "Logo must be a public http(s) image URL." },
      { status: 400 },
    );
  }

  const { error } = await supabase.from("brand_settings").upsert(
    {
      user_id: user.id,
      business_name: businessName || null,
      logo_url: logoUrl,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
    },
    { onConflict: "user_id" },
  );
  if (error) {
    console.error("Failed to save brand settings:", error);
    return NextResponse.json(
      { error: "Could not save your brand settings." },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
