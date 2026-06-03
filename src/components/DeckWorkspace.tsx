"use client";

import { useCallback, useRef, useState } from "react";
import type { Deck } from "@/types/deck";
import { DeckEditor, type SaveStatus } from "@/components/DeckEditor";

// 把 DB 加载到的 deck 交给 DeckEditor 编辑,并以去抖方式自动保存回数据库。
// DeckEditor 自身与持久化无关(只调 onPersist),保持纯编辑组件。
export function DeckWorkspace({ id, initialDeck }: { id: string; initialDeck: Deck }) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef<Deck>(initialDeck);

  const persist = useCallback(
    (deck: Deck) => {
      latest.current = deck;
      setStatus("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/decks/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ deck: latest.current }),
          });
          setStatus(res.ok ? "saved" : "error");
        } catch {
          setStatus("error");
        }
      }, 800);
    },
    [id],
  );

  return (
    <DeckEditor initialDeck={initialDeck} onPersist={persist} saveStatus={status} />
  );
}
