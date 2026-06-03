import type { Deck, Slide, SlideLayout } from "@/types/deck";

// 行内编辑的纯函数:输入旧 Deck,返回新 Deck(不可变更新)。
// 集中放这里 → DeckEditor 只负责把结果交给 setState + updateDeck,组件保持精简。

export function newSlideId(): string {
  return crypto.randomUUID();
}

/** 新建一页:按 layout 准备好该布局需要的空字段,方便立即编辑。 */
export function createSlide(layout: SlideLayout = "bullets"): Slide {
  const slide: Slide = { id: newSlideId(), layout, title: "" };
  return ensureLayoutFields(slide);
}

/** 补齐某布局需要的空字段(切换布局 / 新建页时调用)。 */
function ensureLayoutFields(slide: Slide): Slide {
  const next = { ...slide };
  if (next.layout === "bullets" && !next.bullets) next.bullets = [""];
  if (next.layout === "two_column") {
    if (!next.columnLeft) next.columnLeft = [""];
    if (!next.columnRight) next.columnRight = [""];
  }
  if (
    (next.layout === "section" || next.layout === "quote") &&
    next.body === undefined
  ) {
    next.body = "";
  }
  return next;
}

export function updateSlideAt(
  deck: Deck,
  index: number,
  patch: Partial<Slide>,
): Deck {
  return {
    ...deck,
    slides: deck.slides.map((s, i) => (i === index ? { ...s, ...patch } : s)),
  };
}

/** 切换布局但保留已有字段(切回去不丢内容),并补齐新布局需要的空字段。 */
export function changeLayoutAt(
  deck: Deck,
  index: number,
  layout: SlideLayout,
): Deck {
  return updateSlideAt(
    deck,
    index,
    ensureLayoutFields({ ...deck.slides[index], layout }),
  );
}

export function moveSlide(deck: Deck, index: number, direction: -1 | 1): Deck {
  const target = index + direction;
  if (target < 0 || target >= deck.slides.length) return deck;
  const slides = deck.slides.slice();
  [slides[index], slides[target]] = [slides[target], slides[index]];
  return { ...deck, slides };
}

export function insertSlideAfter(deck: Deck, index: number, slide: Slide): Deck {
  const slides = deck.slides.slice();
  slides.splice(index + 1, 0, slide);
  return { ...deck, slides };
}

export function duplicateSlideAt(deck: Deck, index: number): Deck {
  return insertSlideAfter(deck, index, {
    ...deck.slides[index],
    id: newSlideId(),
  });
}

/** 删除一页;保留至少一页(空 deck 无意义)。 */
export function removeSlideAt(deck: Deck, index: number): Deck {
  if (deck.slides.length <= 1) return deck;
  return { ...deck, slides: deck.slides.filter((_, i) => i !== index) };
}
