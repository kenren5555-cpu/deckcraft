"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import type { Deck } from "@/types/deck";
import { SlideRenderer } from "@/components/slides/SlideRenderer";

// 打印视图(→ 浏览器「另存为 PDF」)。与预览 / 导出同源于一份 Deck JSON。
// 屏幕上呈现为一叠干净的幻灯片卡片 + 顶部工具条;打印时每页铺满一张 16:9 版面、
// 工具条与全局导航隐藏。免费版叠加水印 + 角标;品牌色 / Logo / 业务名按 brand 设置叠加
// (与 .pptx 导出一致)。
export function PrintDeck({
  deck,
  deckId,
  watermark,
  brandVars,
  logoUrl,
  businessName,
}: {
  deck: Deck;
  deckId: string;
  watermark: boolean;
  brandVars?: Record<string, string>;
  logoUrl?: string | null;
  businessName?: string | null;
}) {
  return (
    <div className="bg-surface">
      {/* 打印专用规则。仅在本页挂载,故 @page 只影响该页的打印输出。 */}
      <style>{PRINT_CSS}</style>

      <div className="deck-print-toolbar sticky top-16 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-serif text-lg font-semibold text-ink">
              {deck.title}
            </h1>
            <p className="text-xs text-slate-500">
              {deck.slides.length} slides · choose “Save as PDF” in the print dialog
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/app/deck/${deckId}`}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface"
            >
              ← Back to editor
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
            >
              Save as PDF
            </button>
          </div>
        </div>
      </div>

      <div
        style={brandVars as CSSProperties | undefined}
        className="mx-auto max-w-4xl space-y-6 px-6 py-8 print:space-y-0 print:px-0 print:py-0"
      >
        {deck.slides.map((slide) => (
          <div
            key={slide.id}
            className="deck-print-page relative mx-auto w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
          >
            <SlideRenderer slide={slide} theme={deck.theme} bare />
            {(logoUrl || businessName) && (
              <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
                {logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt=""
                    className="absolute right-5 top-4 h-6 w-auto object-contain"
                  />
                )}
                {businessName && (
                  <span className="absolute bottom-3 left-5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                    {businessName}
                  </span>
                )}
              </div>
            )}
            {watermark && (
              <div
                className="pointer-events-none absolute inset-0 z-10 select-none"
                aria-hidden
              >
                <div className="flex h-full w-full items-center justify-center">
                  <span className="font-serif text-6xl font-semibold tracking-tight text-slate-300/60">
                    DeckCraft
                  </span>
                </div>
                <span className="absolute bottom-3 right-4 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  Made with DeckCraft
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const PRINT_CSS = `
@media print {
  @page { size: 13.333in 7.5in; margin: 0; }
  html, body { background: #ffffff !important; }
  .deck-print-toolbar { display: none !important; }
  .deck-print-page {
    width: 13.333in !important;
    height: 7.5in !important;
    max-width: none !important;
    margin: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    break-after: page;
    break-inside: avoid;
  }
  .deck-print-page:last-child { break-after: auto; }
  /* 强制打印强调色 / 背景标记(否则浏览器默认会省略背景色) */
  .deck-print-page, .deck-print-page * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
`;
