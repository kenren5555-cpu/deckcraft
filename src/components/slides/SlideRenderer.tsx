import type { ReactNode } from "react";
import type { Deck, Slide } from "@/types/deck";

// 按 layout 渲染单页幻灯片。数据源是 Deck JSON(全局唯一契约)。
// 预览专用;导出(Phase 5)由 pptxgenjs 另行从同一份 JSON 生成。

type Theme = Deck["theme"];

interface ThemeStyle {
  frame: string;
  marker: string;
  eyebrow: string;
  rule: boolean;
}

// 同时供编辑态(SlideEditor)复用,避免两套渲染的主题样式漂移。
export const THEME_STYLES: Record<Theme, ThemeStyle> = {
  executive: {
    frame: "border-slate-200 bg-white",
    marker: "bg-accent",
    eyebrow: "text-accent",
    rule: true,
  },
  minimal: {
    frame: "border-slate-200 bg-white",
    marker: "bg-slate-300",
    eyebrow: "text-slate-400",
    rule: false,
  },
  corporate: {
    frame: "border-slate-200 border-l-4 border-l-accent bg-white",
    marker: "bg-accent",
    eyebrow: "text-accent",
    rule: true,
  },
};

function Eyebrow({ t, children }: { t: ThemeStyle; children: ReactNode }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-widest ${t.eyebrow}`}>
      {children}
    </p>
  );
}

function Rule({ t }: { t: ThemeStyle }) {
  if (!t.rule) return null;
  return <span className="mt-3 block h-0.5 w-10 rounded-full bg-accent" aria-hidden />;
}

function BulletList({ items, t }: { items: string[]; t: ThemeStyle }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-[15px] leading-snug text-slate-700">
          <span
            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${t.marker}`}
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ContentHeading({ slide, t }: { slide: Slide; t: ThemeStyle }) {
  return (
    <header>
      <h2 className="font-serif text-2xl font-semibold tracking-tight text-ink">
        {slide.title}
      </h2>
      {slide.subtitle ? (
        <p className="mt-1.5 text-sm text-slate-500">{slide.subtitle}</p>
      ) : (
        <Rule t={t} />
      )}
    </header>
  );
}

function SlideBody({ slide, t }: { slide: Slide; t: ThemeStyle }) {
  switch (slide.layout) {
    case "title":
      return (
        <div className="flex h-full flex-col justify-center">
          <Rule t={t} />
          <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight text-ink">
            {slide.title}
          </h2>
          {slide.subtitle && (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
              {slide.subtitle}
            </p>
          )}
        </div>
      );

    case "closing":
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <Eyebrow t={t}>In closing</Eyebrow>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink">
            {slide.title}
          </h2>
          {slide.subtitle && (
            <p className="mt-3 max-w-xl text-slate-600">{slide.subtitle}</p>
          )}
        </div>
      );

    case "section":
      return (
        <div className="flex h-full flex-col justify-center">
          <Eyebrow t={t}>Section</Eyebrow>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink">
            {slide.title}
          </h2>
          {slide.body && (
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
              {slide.body}
            </p>
          )}
        </div>
      );

    case "quote":
      return (
        <div className="flex h-full flex-col justify-center">
          <span className="font-serif text-5xl leading-none text-accent" aria-hidden>
            &ldquo;
          </span>
          <blockquote className="mt-2 font-serif text-2xl leading-snug text-ink">
            {slide.body || slide.title}
          </blockquote>
          {slide.subtitle && (
            <p className="mt-4 text-sm font-medium uppercase tracking-wide text-slate-500">
              {slide.subtitle}
            </p>
          )}
        </div>
      );

    case "two_column":
      return (
        <div className="flex h-full flex-col">
          <ContentHeading slide={slide} t={t} />
          <div className="mt-6 grid flex-1 grid-cols-2 gap-8">
            <div>{slide.columnLeft && <BulletList items={slide.columnLeft} t={t} />}</div>
            <div>{slide.columnRight && <BulletList items={slide.columnRight} t={t} />}</div>
          </div>
        </div>
      );

    case "bullets":
    default:
      return (
        <div className="flex h-full flex-col">
          <ContentHeading slide={slide} t={t} />
          <div className="mt-6 flex-1">
            {slide.bullets && <BulletList items={slide.bullets} t={t} />}
            {!slide.bullets && slide.body && (
              <p className="leading-relaxed text-slate-700">{slide.body}</p>
            )}
          </div>
        </div>
      );
  }
}

// bare:用于打印视图(→ PDF),去掉卡片圆角/边框/阴影让幻灯片铺满整页,
// 但保留各主题的 frame(如 corporate 的左侧强调色条)。
export function SlideRenderer({
  slide,
  theme,
  bare = false,
}: {
  slide: Slide;
  theme: Theme;
  bare?: boolean;
}) {
  const t = THEME_STYLES[theme] ?? THEME_STYLES.executive;
  const chrome = bare ? "" : "rounded-xl border shadow-sm";
  return (
    <div className={`aspect-[16/9] w-full overflow-hidden ${chrome} ${t.frame}`}>
      <div className="flex h-full flex-col px-10 py-9">
        <SlideBody slide={slide} t={t} />
      </div>
    </div>
  );
}
