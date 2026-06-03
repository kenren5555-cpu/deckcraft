"use client";

import type { ReactNode } from "react";
import type { DeckTheme, Slide } from "@/types/deck";
import { THEME_STYLES } from "@/components/slides/SlideRenderer";
import { AutoGrowTextarea, EditableList } from "@/components/editor/fields";

// 行内编辑版的单页:结构与排版对齐 SlideRenderer,但文本均为可编辑控件。
// 仅承载「编辑态」;干净的「预览态 / 导出真值」仍由 SlideRenderer 负责(避免漂移)。
// 编辑态内容顶部对齐(便于编辑);垂直居中等呈现效果在 Preview 模式查看。

export function SlideEditor({
  slide,
  theme,
  onPatch,
}: {
  slide: Slide;
  theme: DeckTheme;
  onPatch: (patch: Partial<Slide>) => void;
}) {
  const t = THEME_STYLES[theme] ?? THEME_STYLES.executive;

  const setTitle = (value: string) => onPatch({ title: value });
  const setSubtitle = (value: string) => onPatch({ subtitle: value });
  const setBody = (value: string) => onPatch({ body: value });

  // bullets / two_column 共用的标题区(对齐 SlideRenderer 的 ContentHeading)。
  const heading = (
    <header className="space-y-1">
      <AutoGrowTextarea
        value={slide.title}
        onChange={setTitle}
        placeholder="Slide title"
        ariaLabel="Slide title"
        className="font-serif text-2xl font-semibold tracking-tight text-ink"
      />
      <AutoGrowTextarea
        value={slide.subtitle ?? ""}
        onChange={setSubtitle}
        placeholder="Subtitle (optional)"
        ariaLabel="Subtitle"
        className="text-sm text-slate-500"
      />
    </header>
  );

  let body: ReactNode;
  switch (slide.layout) {
    case "title":
      body = (
        <>
          <span className="block h-0.5 w-10 rounded-full bg-accent" aria-hidden />
          <AutoGrowTextarea
            value={slide.title}
            onChange={setTitle}
            placeholder="Presentation title"
            ariaLabel="Title"
            className="font-serif text-4xl font-semibold leading-tight tracking-tight text-ink"
          />
          <AutoGrowTextarea
            value={slide.subtitle ?? ""}
            onChange={setSubtitle}
            placeholder="Subtitle (optional)"
            ariaLabel="Subtitle"
            className="max-w-2xl text-lg leading-relaxed text-slate-600"
          />
        </>
      );
      break;

    case "closing":
      body = (
        <>
          <Eyebrow className={t.eyebrow}>In closing</Eyebrow>
          <AutoGrowTextarea
            value={slide.title}
            onChange={setTitle}
            placeholder="Closing line"
            ariaLabel="Title"
            className="font-serif text-3xl font-semibold tracking-tight text-ink"
          />
          <AutoGrowTextarea
            value={slide.subtitle ?? ""}
            onChange={setSubtitle}
            placeholder="Subtitle (optional)"
            ariaLabel="Subtitle"
            className="text-slate-600"
          />
        </>
      );
      break;

    case "section":
      body = (
        <>
          <Eyebrow className={t.eyebrow}>Section</Eyebrow>
          <AutoGrowTextarea
            value={slide.title}
            onChange={setTitle}
            placeholder="Section title"
            ariaLabel="Title"
            className="font-serif text-3xl font-semibold tracking-tight text-ink"
          />
          <AutoGrowTextarea
            value={slide.body ?? ""}
            onChange={setBody}
            placeholder="Section intro (optional)"
            ariaLabel="Body"
            className="max-w-2xl leading-relaxed text-slate-600"
          />
        </>
      );
      break;

    case "quote":
      body = (
        <>
          <span className="font-serif text-5xl leading-none text-accent" aria-hidden>
            &ldquo;
          </span>
          <AutoGrowTextarea
            value={slide.body ?? ""}
            onChange={setBody}
            placeholder="The quote"
            ariaLabel="Quote"
            className="font-serif text-2xl leading-snug text-ink"
          />
          <AutoGrowTextarea
            value={slide.subtitle ?? ""}
            onChange={setSubtitle}
            placeholder="Attribution (optional)"
            ariaLabel="Attribution"
            className="text-sm font-medium uppercase tracking-wide text-slate-500"
          />
        </>
      );
      break;

    case "two_column":
      body = (
        <>
          {heading}
          <div className="grid grid-cols-2 gap-8">
            <EditableList
              items={slide.columnLeft ?? []}
              onChange={(items) => onPatch({ columnLeft: items })}
              markerClass={t.marker}
              placeholder="Point"
              addLabel="Add point"
              ariaPrefix="Left point"
              itemClassName="text-[15px] leading-snug text-slate-700"
            />
            <EditableList
              items={slide.columnRight ?? []}
              onChange={(items) => onPatch({ columnRight: items })}
              markerClass={t.marker}
              placeholder="Point"
              addLabel="Add point"
              ariaPrefix="Right point"
              itemClassName="text-[15px] leading-snug text-slate-700"
            />
          </div>
        </>
      );
      break;

    case "bullets":
    default:
      body = (
        <>
          {heading}
          <EditableList
            items={slide.bullets ?? []}
            onChange={(items) => onPatch({ bullets: items })}
            markerClass={t.marker}
            placeholder="Key point"
            addLabel="Add point"
            ariaPrefix="Bullet"
            itemClassName="text-[15px] leading-snug text-slate-700"
          />
        </>
      );
      break;
  }

  return (
    <div className={`flex min-h-[440px] w-full flex-col rounded-xl border shadow-sm ${t.frame}`}>
      <div className="flex flex-1 flex-col gap-4 px-10 py-9">{body}</div>
    </div>
  );
}

function Eyebrow({ className, children }: { className: string; children: ReactNode }) {
  return (
    <p className={`px-1.5 text-xs font-semibold uppercase tracking-widest ${className}`}>
      {children}
    </p>
  );
}
