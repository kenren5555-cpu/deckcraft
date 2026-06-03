"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import type { Deck } from "@/types/deck";
import { getDeckSnapshot } from "@/lib/deckStore";
import { DeckEditor } from "@/components/DeckEditor";

// 加载器:从 sessionStorage 解析本会话的 deck(useSyncExternalStore 处理
// 服务端快照 / hydration)。命中后交给 DeckEditor 做行内编辑;key={id} 保证
// 切换到不同 deck 时编辑器状态重置。
// 服务端快照返回 undefined(= 加载中);客户端 hydration 后读取真实值。
const EMPTY_SUBSCRIBE = () => () => {};

export function DeckPreview({ id }: { id: string }) {
  const deck = useSyncExternalStore<Deck | null | undefined>(
    EMPTY_SUBSCRIBE,
    () => getDeckSnapshot(id),
    () => undefined,
  );

  if (deck === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-24 text-center text-slate-500">
        Loading deck…
      </div>
    );
  }

  if (deck === null) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-24">
        <div className="rounded-xl border border-dashed border-slate-300 bg-surface px-8 py-16 text-center">
          <h1 className="font-serif text-2xl font-semibold text-ink">
            This deck is not in your browser session
          </h1>
          <p className="mx-auto mt-2 max-w-md text-slate-600">
            Decks are not saved yet (persistence arrives later). Generate a new
            one to preview it here.
          </p>
          <Link
            href="/app/new"
            className="mt-6 inline-block rounded-xl bg-accent px-5 py-2.5 font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Start a deck
          </Link>
        </div>
      </div>
    );
  }

  return <DeckEditor key={id} id={id} initialDeck={deck} />;
}
