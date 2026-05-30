// DeckCraft 的全局唯一契约。
// 一份 Deck JSON 同时驱动:预览渲染、行内编辑、导出(.pptx / PDF)。
// 任何阶段都不要在此之外另造结构。

export type SlideLayout =
  | "title"
  | "section"
  | "bullets"
  | "two_column"
  | "quote"
  | "closing";

export interface Slide {
  id: string;
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  bullets?: string[]; // bullets 布局
  columnLeft?: string[]; // two_column 布局
  columnRight?: string[]; // two_column 布局
  body?: string; // quote / section 布局
  notes?: string; // 演讲备注
}

export type DeckTheme = "executive" | "minimal" | "corporate";

export interface Deck {
  title: string;
  theme: DeckTheme;
  slides: Slide[];
}
