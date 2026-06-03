import type { Deck } from "@/types/deck";

// Phase 2/3:暂以浏览器 sessionStorage 持久化(账号级持久化在 Phase 4 接入 Supabase)。
// 这里同时充当 useSyncExternalStore 的外部 store:
//  - getDeckSnapshot(id) 返回稳定引用(同一引用直到 updateDeck 替换),供预览读取;
//  - updateDeck(id, deck) 行内编辑时回写,既更新内存快照也写入 sessionStorage,
//    刷新或重新进入该页都能拿到最新内容。
// 仅在客户端调用(事件处理 / 客户端组件)。

const PREFIX = "deckcraft:deck:";

// 内存快照缓存:保证 getDeckSnapshot 返回稳定引用(useSyncExternalStore 的要求)。
const cache = new Map<string, Deck | null>();

function readFromSession(id: string): Deck | null {
  try {
    const raw = sessionStorage.getItem(PREFIX + id);
    return raw ? (JSON.parse(raw) as Deck) : null;
  } catch {
    return null;
  }
}

function persist(id: string, deck: Deck): void {
  cache.set(id, deck);
  try {
    sessionStorage.setItem(PREFIX + id, JSON.stringify(deck));
  } catch {
    // 存储不可用(隐私模式 / 超配额)时静默失败:内存快照仍可用,仅刷新后丢失。
  }
}

export function storeDeck(deck: Deck): string {
  const id = crypto.randomUUID();
  persist(id, deck);
  return id;
}

/** useSyncExternalStore 的快照读取:首次按需从 sessionStorage 载入并缓存。 */
export function getDeckSnapshot(id: string): Deck | null {
  if (!cache.has(id)) cache.set(id, readFromSession(id));
  return cache.get(id) ?? null;
}

/** 行内编辑回写:替换内存快照(新引用)并持久化到 sessionStorage。 */
export function updateDeck(id: string, deck: Deck): void {
  persist(id, deck);
}
