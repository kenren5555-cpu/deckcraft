"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import type { Deck } from "@/types/deck";
import { loadDeck } from "@/lib/deckStore";
import { SlideRenderer } from "@/components/slides/SlideRenderer";

// sessionStorage 是客户端专有数据,用 useSyncExternalStore 读取(React 19 推荐方式):
// 服务端快照返回 undefined(= 加载中);客户端 hydration 后读取一次真实值。
// 用 Map 缓存每个 id 的快照,保证 getSnapshot 返回稳定引用(否则 React 会警告)。
const EMPTY_SUBSCRIBE = () => () => {};
const snapshotCache = new Map<string, Deck | null>();

function getClientSnapshot(id: string): Deck | null {
  if (!snapshotCache.has(id)) {
    snapshotCache.set(id, loadDeck(id));
  }
  return snapshotCache.get(id) ?? null;
}

export function DeckPreview({ id }: { id: string }) {
  const deck = useSyncExternalStore<Deck | null | undefined>(
    EMPTY_SUBSCRIBE,
    () => getClientSnapshot(id),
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

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            {deck.theme} theme · {deck.slides.length} slides
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink">
            {deck.title}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled
            title="Export arrives in a later phase"
            className="cursor-not-allowed rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-400"
          >
            Export PDF
          </button>
          <button
            type="button"
            disabled
            title="Export arrives in a later phase"
            className="cursor-not-allowed rounded-xl bg-accent/40 px-4 py-2 text-sm font-medium text-white"
          >
            Export PPTX
          </button>
        </div>
      </div>

      <div className="mt-10 space-y-10">
        {deck.slides.map((slide, index) => (
          <div key={slide.id}>
            <div className="mb-2 flex items-center gap-3 text-xs text-slate-400">
              <span className="font-mono">
                {String(index + 1).padStart(2, "0")} / {deck.slides.length}
              </span>
              <span className="uppercase tracking-wide">{slide.layout}</span>
            </div>
            <SlideRenderer slide={slide} theme={deck.theme} />
            {slide.notes && (
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-500">
                <span className="font-medium text-slate-600">Notes — </span>
                {slide.notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
