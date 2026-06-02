import type { Deck } from "@/types/deck";

// Phase 2 暂不做持久化(持久化在 Phase 4 接入 Supabase)。
// 这里把生成的 deck 暂存在浏览器 sessionStorage,用一个随机 id 关联,
// 供 /app/deck/[id] 预览读取。仅在客户端调用(事件处理 / useEffect)。

const PREFIX = "deckcraft:deck:";

export function storeDeck(deck: Deck): string {
  const id = crypto.randomUUID();
  sessionStorage.setItem(PREFIX + id, JSON.stringify(deck));
  return id;
}

export function loadDeck(id: string): Deck | null {
  try {
    const raw = sessionStorage.getItem(PREFIX + id);
    return raw ? (JSON.parse(raw) as Deck) : null;
  } catch {
    return null;
  }
}
