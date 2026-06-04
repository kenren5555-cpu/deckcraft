"use client";

import { useCallback, useRef, useState } from "react";
import type { Deck } from "@/types/deck";
import { DeckEditor, type SaveStatus } from "@/components/DeckEditor";

// 把 DB 加载到的 deck 交给 DeckEditor 编辑,并以去抖方式自动保存回数据库。
// DeckEditor 自身与持久化无关(只调 onPersist),保持纯编辑组件。
// 导出 / 打印前会先 flush(取消去抖、立即保存),保证「库里那份 = 你看到的那份」。
export function DeckWorkspace({
  id,
  initialDeck,
  brandVars,
}: {
  id: string;
  initialDeck: Deck;
  brandVars?: Record<string, string>;
}) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef<Deck>(initialDeck);
  const dirty = useRef(false);

  const save = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setStatus("saving");
    try {
      const res = await fetch(`/api/decks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deck: latest.current }),
      });
      if (res.ok) dirty.current = false;
      setStatus(res.ok ? "saved" : "error");
    } catch {
      setStatus("error");
    }
  }, [id]);

  const persist = useCallback(
    (deck: Deck) => {
      latest.current = deck;
      dirty.current = true;
      setStatus("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void save();
      }, 800);
    },
    [save],
  );

  // 导出 / 打印前调用:若有未落库的改动,立即保存一次再放行。
  const flush = useCallback(async () => {
    if (!dirty.current) return;
    await save();
  }, [save]);

  return (
    <DeckEditor
      initialDeck={initialDeck}
      deckId={id}
      onPersist={persist}
      onBeforeExport={flush}
      saveStatus={status}
      brandVars={brandVars}
    />
  );
}
