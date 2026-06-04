import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// 从上传的 .docx 抽取纯文本(MVP 只抽文本,不还原版面 —— 见「不做清单」)。
// 抽完即丢,不落盘 / 不入库;前端把文本填进输入框,用户可复核后再生成。
export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to upload.", code: "unauthenticated" },
      { status: 401 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected a file upload." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }
  const isDocx =
    file.type === DOCX_MIME || file.name.toLowerCase().endsWith(".docx");
  if (!isDocx) {
    return NextResponse.json(
      { error: "Please upload a Word .docx file." },
      { status: 415 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "That file is too large (max 10 MB)." },
      { status: 413 },
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const { value } = await mammoth.extractRawText({ buffer });
    const text = value.trim();
    if (text.length < 20) {
      return NextResponse.json(
        { error: "That document didn't contain enough text to use." },
        { status: 422 },
      );
    }
    return NextResponse.json({ text });
  } catch (error) {
    console.error("docx extraction failed:", error);
    return NextResponse.json(
      { error: "Could not read that document. Try pasting the text instead." },
      { status: 500 },
    );
  }
}
