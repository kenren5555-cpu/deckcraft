import PptxGenJS from "pptxgenjs";
import type { Deck, Slide } from "@/types/deck";

// 由一份 Deck JSON 生成可在 PowerPoint 继续编辑的 .pptx —— 与屏幕预览
// (SlideRenderer)同源于同一份 Deck JSON(全局唯一契约),只是落到 PPTX 媒介。
// 字体刻意选用 PowerPoint / Keynote / WPS 普遍自带的 Georgia(衬线)与 Calibri(正文),
// 保证导出后跨平台不丢字形、且每个文本框都可继续编辑(这正是相对「图片式 PPT」的护城河)。
// 本文件不触碰任何模型;LLM 调用仍只允许出现在 src/lib/llm.ts。

type Theme = Deck["theme"];
type PptxSlide = PptxGenJS.Slide;

const FONT_SERIF = "Georgia";
const FONT_SANS = "Calibri";

// 取自设计 token(globals.css)与 SlideRenderer 的灰阶层级,转为 pptx 的 HEX(不带 #)。
const COLOR = {
  ink: "0B1220",
  bodyStrong: "334155", // slate-700
  body: "475569", // slate-600
  muted: "64748B", // slate-500
  faint: "94A3B8", // slate-400
  accent: "4F46E5",
  watermark: "E7EAF1", // 极浅的强调灰,作背景水印
} as const;

interface ThemePptx {
  eyebrowAccent: boolean; // eyebrow 用强调色(否则用浅灰)
  rule: boolean;
  leftBar: boolean;
}

// 对应 SlideRenderer 的 THEME_STYLES:executive/corporate 有强调横线,corporate 额外加左侧色条,
// minimal 收敛(无横线、eyebrow 用浅灰)。
const THEME_PPTX: Record<Theme, ThemePptx> = {
  executive: { eyebrowAccent: true, rule: true, leftBar: false },
  minimal: { eyebrowAccent: false, rule: false, leftBar: false },
  corporate: { eyebrowAccent: true, rule: true, leftBar: true },
};

// LAYOUT_WIDE = 13.333 × 7.5 英寸(现代 PowerPoint 默认 16:9 画布)。
const PAGE_W = 13.333;
const PAGE_H = 7.5;
const MARGIN_X = 0.9;

// 品牌(已在服务端解析好):accent 为 #rrggbb 或纯 6 位 hex;logoDataUri 形如 "image/png;base64,…"。
export interface PptxBrand {
  accent?: string | null;
  businessName?: string | null;
  logoDataUri?: string | null;
}

export interface DeckToPptxOptions {
  /** 免费版:加背景水印 + 右下角标「Made with DeckCraft」。付费版传 false。 */
  watermark: boolean;
  /** 品牌:强调色 / 业务名 / Logo(均可选)。 */
  brand?: PptxBrand;
}

// 规整为 pptx 用的 6 位大写 hex(去 #);非法返回 null。
function normalizeHex(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim().replace(/^#/, "");
  return /^[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : null;
}

export async function deckToPptxBuffer(
  deck: Deck,
  opts: DeckToPptxOptions,
): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = deck.title || "DeckCraft deck";
  pptx.author = "DeckCraft";

  const RECT = pptx.ShapeType.rect;
  const t = THEME_PPTX[deck.theme] ?? THEME_PPTX.executive;
  // 生效的强调色:品牌主色优先,否则默认 DeckCraft 强调色。
  const accent = normalizeHex(opts.brand?.accent) ?? COLOR.accent;
  const contentX = t.leftBar ? 1.08 : MARGIN_X;
  const contentW = PAGE_W - contentX - MARGIN_X;

  // ── 小工具(闭包,复用主题与画布常量) ──
  const addRule = (s: PptxSlide, x: number, y: number) =>
    s.addShape(RECT, {
      x,
      y,
      w: 0.62,
      h: 0.055,
      fill: { color: accent },
      line: { type: "none" },
    });

  const addEyebrow = (
    s: PptxSlide,
    text: string,
    o: { x: number; y: number; w: number; align?: "left" | "center" },
  ) =>
    s.addText(text.toUpperCase(), {
      x: o.x,
      y: o.y,
      w: o.w,
      h: 0.3,
      align: o.align ?? "left",
      fontFace: FONT_SANS,
      fontSize: 12,
      bold: true,
      color: t.eyebrowAccent ? accent : COLOR.faint,
      charSpacing: 2,
    });

  const addBullets = (
    s: PptxSlide,
    items: string[],
    box: { x: number; y: number; w: number; h: number },
  ) =>
    s.addText(
      items.map((text) => ({
        text,
        options: {
          bullet: { characterCode: "2022", indent: 18 },
          color: COLOR.bodyStrong,
          fontSize: 16,
          paraSpaceAfter: 9,
        },
      })),
      { ...box, fontFace: FONT_SANS, valign: "top", lineSpacing: 24 },
    );

  // bullets / two_column 共用的顶部标题区。
  const addContentHeader = (s: PptxSlide, slide: Slide) => {
    s.addText(slide.title, {
      x: contentX,
      y: 0.6,
      w: contentW,
      h: 0.95,
      fontFace: FONT_SERIF,
      fontSize: 26,
      bold: true,
      color: COLOR.ink,
      valign: "top",
      lineSpacing: 30,
    });
    if (slide.subtitle) {
      s.addText(slide.subtitle, {
        x: contentX,
        y: 1.52,
        w: contentW,
        h: 0.4,
        fontFace: FONT_SANS,
        fontSize: 13,
        color: COLOR.muted,
      });
    } else if (t.rule) {
      addRule(s, contentX, 1.56);
    }
  };

  for (const slide of deck.slides) {
    const s = pptx.addSlide();
    s.background = { color: "FFFFFF" };

    if (t.leftBar) {
      s.addShape(RECT, {
        x: 0,
        y: 0,
        w: 0.14,
        h: PAGE_H,
        fill: { color: accent },
        line: { type: "none" },
      });
    }

    // 水印画在内容之下(先画),让正文文字覆盖其上。
    if (opts.watermark) {
      s.addText("DeckCraft", {
        x: 0,
        y: 2.55,
        w: PAGE_W,
        h: 2.4,
        align: "center",
        valign: "middle",
        fontFace: FONT_SERIF,
        fontSize: 60,
        bold: true,
        color: COLOR.watermark,
      });
    }

    renderSlideBody(s, slide, {
      t,
      accent,
      contentX,
      contentW,
      addRule,
      addEyebrow,
      addBullets,
      addContentHeader,
    });

    if (slide.notes) s.addNotes(slide.notes);

    // 品牌:Logo(右上)+ 业务名(左下),每页一致。
    if (opts.brand?.logoDataUri) {
      try {
        s.addImage({
          data: opts.brand.logoDataUri,
          x: PAGE_W - 1.95,
          y: 0.33,
          w: 1.5,
          h: 0.5,
          sizing: { type: "contain", w: 1.5, h: 0.5 },
        });
      } catch {
        // Logo 数据异常时跳过,不影响导出。
      }
    }
    if (opts.brand?.businessName) {
      s.addText(opts.brand.businessName, {
        x: contentX,
        y: PAGE_H - 0.46,
        w: contentW * 0.6,
        h: 0.3,
        align: "left",
        fontFace: FONT_SANS,
        fontSize: 9,
        color: COLOR.muted,
      });
    }

    if (opts.watermark) {
      s.addText("Made with DeckCraft", {
        x: PAGE_W - 3.6,
        y: PAGE_H - 0.46,
        w: 3.4,
        h: 0.3,
        align: "right",
        fontFace: FONT_SANS,
        fontSize: 9,
        color: COLOR.faint,
      });
    }
  }

  // runtime = nodejs:nodebuffer 直接给到 Node Buffer。
  const data = (await pptx.write({ outputType: "nodebuffer" })) as unknown as Buffer;
  return data;
}

// 渲染上下文:把闭包工具一并传入,保持各 layout 函数无副作用、易读。
interface RenderCtx {
  t: ThemePptx;
  accent: string;
  contentX: number;
  contentW: number;
  addRule: (s: PptxSlide, x: number, y: number) => void;
  addEyebrow: (
    s: PptxSlide,
    text: string,
    o: { x: number; y: number; w: number; align?: "left" | "center" },
  ) => void;
  addBullets: (
    s: PptxSlide,
    items: string[],
    box: { x: number; y: number; w: number; h: number },
  ) => void;
  addContentHeader: (s: PptxSlide, slide: Slide) => void;
}

function renderSlideBody(s: PptxSlide, slide: Slide, ctx: RenderCtx): void {
  const { t, accent, contentX, contentW } = ctx;

  switch (slide.layout) {
    case "title": {
      if (t.rule) ctx.addRule(s, contentX, 2.5);
      s.addText(slide.title, {
        x: contentX,
        y: 2.72,
        w: contentW,
        h: 1.5,
        fontFace: FONT_SERIF,
        fontSize: 40,
        bold: true,
        color: COLOR.ink,
        valign: "top",
        lineSpacing: 46,
      });
      if (slide.subtitle) {
        s.addText(slide.subtitle, {
          x: contentX,
          y: 4.35,
          w: contentW * 0.82,
          h: 1.1,
          fontFace: FONT_SANS,
          fontSize: 18,
          color: COLOR.body,
          lineSpacing: 27,
        });
      }
      return;
    }

    case "section": {
      ctx.addEyebrow(s, "Section", { x: contentX, y: 2.45, w: contentW });
      s.addText(slide.title, {
        x: contentX,
        y: 2.82,
        w: contentW,
        h: 1.2,
        fontFace: FONT_SERIF,
        fontSize: 30,
        bold: true,
        color: COLOR.ink,
        valign: "top",
        lineSpacing: 36,
      });
      if (slide.body) {
        s.addText(slide.body, {
          x: contentX,
          y: 4.05,
          w: contentW * 0.85,
          h: 1.6,
          fontFace: FONT_SANS,
          fontSize: 16,
          color: COLOR.body,
          valign: "top",
          lineSpacing: 24,
        });
      }
      return;
    }

    case "quote": {
      s.addText("“", {
        x: contentX - 0.06,
        y: 1.75,
        w: 1.2,
        h: 1.1,
        fontFace: FONT_SERIF,
        fontSize: 64,
        bold: true,
        color: accent,
        valign: "top",
      });
      s.addText(slide.body || slide.title, {
        x: contentX,
        y: 2.85,
        w: contentW * 0.92,
        h: 2.3,
        fontFace: FONT_SERIF,
        fontSize: 26,
        color: COLOR.ink,
        valign: "top",
        lineSpacing: 34,
      });
      if (slide.subtitle) {
        ctx.addEyebrow(s, slide.subtitle, { x: contentX, y: 5.3, w: contentW });
      }
      return;
    }

    case "closing": {
      const fullW = PAGE_W - 2 * MARGIN_X;
      ctx.addEyebrow(s, "In closing", { x: MARGIN_X, y: 2.5, w: fullW, align: "center" });
      s.addText(slide.title, {
        x: MARGIN_X,
        y: 2.92,
        w: fullW,
        h: 1.4,
        align: "center",
        fontFace: FONT_SERIF,
        fontSize: 30,
        bold: true,
        color: COLOR.ink,
        valign: "top",
        lineSpacing: 36,
      });
      if (slide.subtitle) {
        s.addText(slide.subtitle, {
          x: MARGIN_X + fullW * 0.1,
          y: 4.4,
          w: fullW * 0.8,
          h: 1.0,
          align: "center",
          fontFace: FONT_SANS,
          fontSize: 16,
          color: COLOR.body,
          lineSpacing: 24,
        });
      }
      return;
    }

    case "two_column": {
      ctx.addContentHeader(s, slide);
      const gap = 0.5;
      const colW = (contentW - gap) / 2;
      const boxY = 1.95;
      const boxH = PAGE_H - boxY - 0.6;
      if (slide.columnLeft?.length) {
        ctx.addBullets(s, slide.columnLeft, { x: contentX, y: boxY, w: colW, h: boxH });
      }
      if (slide.columnRight?.length) {
        ctx.addBullets(s, slide.columnRight, {
          x: contentX + colW + gap,
          y: boxY,
          w: colW,
          h: boxH,
        });
      }
      return;
    }

    case "bullets":
    default: {
      ctx.addContentHeader(s, slide);
      const boxY = 1.95;
      const boxH = PAGE_H - boxY - 0.6;
      if (slide.bullets?.length) {
        ctx.addBullets(s, slide.bullets, { x: contentX, y: boxY, w: contentW, h: boxH });
      } else if (slide.body) {
        s.addText(slide.body, {
          x: contentX,
          y: boxY,
          w: contentW,
          h: boxH,
          fontFace: FONT_SANS,
          fontSize: 16,
          color: COLOR.bodyStrong,
          valign: "top",
          lineSpacing: 24,
        });
      }
      return;
    }
  }
}
