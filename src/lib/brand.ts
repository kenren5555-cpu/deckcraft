import type { createSupabaseServerClient } from "@/lib/supabase/server";

// 品牌设置(brand_settings)。应用于:工作台预览、打印 PDF、.pptx 导出 —— 让交付物带上
// 顾问自己的业务名 / 配色 / Logo(产品的信任护城河)。MVP 用 logo 公网 URL(不引入 Storage)。

type ServerClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export interface BrandSettings {
  businessName: string | null;
  logoUrl: string | null;
  primaryColor: string | null; // #RRGGBB
  secondaryColor: string | null; // #RRGGBB
}

// 设计 token 默认值(globals.css 的 --color-accent / --color-accent-strong)。
export const DEFAULT_ACCENT = "#4F46E5";
export const DEFAULT_ACCENT_STRONG = "#4338CA";

// 仅接受 #RGB / #RRGGBB,规整为小写 #RRGGBB;非法返回 null。
export function sanitizeHexColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return v.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(v)) {
    const [r, g, b] = v.slice(1);
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
}

// 仅接受 http(s) 的 URL(避免存入 javascript: 等)。
export function sanitizeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:" ? v : null;
  } catch {
    return null;
  }
}

export async function getBrandSettings(
  supabase: ServerClient,
  userId: string,
): Promise<BrandSettings | null> {
  const { data } = await supabase
    .from("brand_settings")
    .select("business_name, logo_url, primary_color, secondary_color")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  return {
    businessName:
      typeof data.business_name === "string" && data.business_name.trim()
        ? data.business_name.trim()
        : null,
    logoUrl: sanitizeUrl(data.logo_url),
    primaryColor: sanitizeHexColor(data.primary_color),
    secondaryColor: sanitizeHexColor(data.secondary_color),
  };
}

// 生效的强调色(品牌主色优先,否则用默认)。
export function brandAccent(brand: BrandSettings | null): string {
  return brand?.primaryColor ?? DEFAULT_ACCENT;
}
export function brandAccentStrong(brand: BrandSettings | null): string {
  return brand?.secondaryColor ?? brand?.primaryColor ?? DEFAULT_ACCENT_STRONG;
}

// 供预览 / 打印用:覆盖 Tailwind 主题变量,使 bg-accent / text-accent 跟随品牌色。
// 无品牌色时返回 undefined(不覆盖,沿用默认 DeckCraft 强调色)。
export function brandCssVars(
  brand: BrandSettings | null,
): Record<string, string> | undefined {
  if (!brand?.primaryColor && !brand?.secondaryColor) return undefined;
  return {
    "--color-accent": brandAccent(brand),
    "--color-accent-strong": brandAccentStrong(brand),
  };
}
