import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deckToPptxBuffer } from "@/lib/pptx";
import { getBrandSettings } from "@/lib/brand";
import type { Deck } from "@/types/deck";

// 由 Deck JSON 生成可编辑的 .pptx 并作为附件下载。
// 契约:导出与预览 / 编辑同源于库里那份 deck_json —— 客户端在导出前会先 flush 保存,
// 因此这里直接按 id 读库(RLS 保证仅本人可读),既权威又与「打印视图 → PDF」路径一致。
// 免费版加水印 + 角标;付费版无水印。plan 只读自服务端,客户端无法篡改。
export const runtime = "nodejs";
export const maxDuration = 30;

// 尽力获取 Logo 并转成 pptxgenjs 可用的 base64(形如 "image/png;base64,…",不带 data: 前缀)。
// 仅接受 PowerPoint 可靠渲染的栅格格式;失败 / 超时 / 过大一律返回 null(跳过,不影响导出)。
async function fetchLogoData(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const mime = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!/^image\/(png|jpe?g|gif)$/.test(mime)) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.byteLength > 3 * 1024 * 1024) return null; // 3 MB 上限
    return `${mime};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

// 把任意标题压成安全的 ASCII 文件名(中文标题用 RFC 5987 的 filename* 另行保留)。
function asciiFileName(title: string): string {
  const cleaned = title
    .replace(/[^\x20-\x7E]/g, "") // 去掉非 ASCII(中文等)
    .replace(/[\\/:*?"<>|]/g, "") // 去掉文件系统非法字符
    .trim()
    .slice(0, 80);
  return cleaned || "deck";
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to export.", code: "unauthenticated" },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const id = (body as { id?: unknown })?.id;
  if (typeof id !== "string" || !id) {
    return NextResponse.json({ error: "Missing deck id." }, { status: 400 });
  }

  // 读 deck(RLS:非本人 / 不存在 → 无行)。
  const { data: row } = await supabase
    .from("decks")
    .select("title, deck_json")
    .eq("id", id)
    .single();
  if (!row) {
    return NextResponse.json({ error: "Deck not found." }, { status: 404 });
  }
  const deck = row.deck_json as Deck;
  if (!deck || !Array.isArray(deck.slides) || deck.slides.length === 0) {
    return NextResponse.json({ error: "This deck has no slides to export." }, { status: 400 });
  }

  // plan 决定是否加水印(付费版去水印)。读自本人 profile(RLS 允许 self-select)。
  const { data: profile } = await supabase
    .from("users")
    .select("plan")
    .eq("id", user.id)
    .maybeSingle();
  const watermark = (profile?.plan ?? "free") !== "paid";

  // 品牌:强调色 / 业务名 / Logo(均可选;Logo 尽力抓取,失败则跳过)。
  const brand = await getBrandSettings(supabase, user.id);
  const logoDataUri = brand?.logoUrl ? await fetchLogoData(brand.logoUrl) : null;

  let buffer: Buffer;
  try {
    buffer = await deckToPptxBuffer(deck, {
      watermark,
      brand: {
        accent: brand?.primaryColor ?? null,
        businessName: brand?.businessName ?? null,
        logoDataUri,
      },
    });
  } catch (error) {
    console.error("PPTX export failed:", error);
    return NextResponse.json(
      { error: "Could not build the PowerPoint file. Please try again." },
      { status: 500 },
    );
  }

  const name = asciiFileName(deck.title || row.title || "deck");
  const utf8Name = encodeURIComponent(`${deck.title || row.title || "deck"}.pptx`);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": `attachment; filename="${name}.pptx"; filename*=UTF-8''${utf8Name}`,
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store",
    },
  });
}
