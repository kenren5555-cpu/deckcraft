"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { Deck, DeckTheme, Slide, SlideLayout } from "@/types/deck";
import {
  changeLayoutAt,
  createSlide,
  duplicateSlideAt,
  insertSlideAfter,
  moveSlide,
  removeSlideAt,
  updateSlideAt,
} from "@/lib/deckMutations";
import { SlideEditor } from "@/components/slides/SlideEditor";
import { SlideRenderer } from "@/components/slides/SlideRenderer";
import { AutoGrowTextarea } from "@/components/editor/fields";

// 行内编辑工作台:持有 deck 状态(单一可变副本),所有改动经 apply() 同步回
// sessionStorage(updateDeck)并即时反映在预览里。编辑态用 SlideEditor,
// 「Preview」用 SlideRenderer 看导出真值。整份 Deck JSON 始终是唯一契约。

export type SaveStatus = "idle" | "saving" | "saved" | "error";

const SAVE_LABEL: Record<SaveStatus, string> = {
  idle: "",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
};

const LAYOUT_OPTIONS: { value: SlideLayout; label: string }[] = [
  { value: "title", label: "Title" },
  { value: "section", label: "Section" },
  { value: "bullets", label: "Bullets" },
  { value: "two_column", label: "Two column" },
  { value: "quote", label: "Quote" },
  { value: "closing", label: "Closing" },
];

const THEME_OPTIONS: DeckTheme[] = ["executive", "minimal", "corporate"];

type Mode = "edit" | "preview";

export function DeckEditor({
  initialDeck,
  onPersist,
  saveStatus = "idle",
}: {
  initialDeck: Deck;
  onPersist: (deck: Deck) => void;
  saveStatus?: SaveStatus;
}) {
  const [deck, setDeck] = useState<Deck>(initialDeck);
  const [mode, setMode] = useState<Mode>("edit");
  // 删除需二次确认(无 undo,避免误删整页内容)。
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  function apply(next: Deck) {
    setDeck(next);
    onPersist(next);
    if (pendingDelete) setPendingDelete(null);
  }

  function handleDelete(index: number, slideId: string) {
    if (pendingDelete !== slideId) {
      setPendingDelete(slideId);
      return;
    }
    apply(removeSlideAt(deck, index));
  }

  const editing = mode === "edit";

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="px-1.5 text-xs font-semibold uppercase tracking-widest text-accent">
            {deck.slides.length} slides
          </p>
          {editing ? (
            <div className="mt-1">
              <AutoGrowTextarea
                value={deck.title}
                onChange={(value) => apply({ ...deck, title: value })}
                placeholder="Deck title"
                ariaLabel="Deck title"
                className="font-serif text-3xl font-semibold tracking-tight text-ink"
              />
            </div>
          ) : (
            <h1 className="mt-1 px-1.5 font-serif text-3xl font-semibold tracking-tight text-ink">
              {deck.title}
            </h1>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SAVE_LABEL[saveStatus] && (
            <span
              role="status"
              className={`mr-1 text-xs ${saveStatus === "error" ? "text-red-600" : "text-slate-400"}`}
            >
              {SAVE_LABEL[saveStatus]}
            </span>
          )}
          <label className="sr-only" htmlFor="deck-theme">
            Theme
          </label>
          <select
            id="deck-theme"
            value={deck.theme}
            onChange={(event) => apply({ ...deck, theme: event.target.value as DeckTheme })}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm capitalize text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          >
            {THEME_OPTIONS.map((th) => (
              <option key={th} value={th} className="capitalize">
                {th}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl border border-slate-300 bg-white p-0.5 text-sm">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                editing ? "bg-accent text-white" : "text-slate-600 hover:text-ink"
              }`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                !editing ? "bg-accent text-white" : "text-slate-600 hover:text-ink"
              }`}
            >
              Preview
            </button>
          </div>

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

      <ol className="mt-10 space-y-10">
        {deck.slides.map((slide, index) => (
          <li key={slide.id}>
            {editing ? (
              <SlideToolbar
                index={index}
                total={deck.slides.length}
                slide={slide}
                pendingDelete={pendingDelete === slide.id}
                onLayout={(layout) => apply(changeLayoutAt(deck, index, layout))}
                onMoveUp={() => apply(moveSlide(deck, index, -1))}
                onMoveDown={() => apply(moveSlide(deck, index, 1))}
                onDuplicate={() => apply(duplicateSlideAt(deck, index))}
                onAdd={() => apply(insertSlideAfter(deck, index, createSlide("bullets")))}
                onDelete={() => handleDelete(index, slide.id)}
              />
            ) : (
              <div className="mb-2 flex items-center gap-3 px-1 text-xs text-slate-400">
                <span className="font-mono">
                  {String(index + 1).padStart(2, "0")} / {deck.slides.length}
                </span>
                <span className="uppercase tracking-wide">{slide.layout}</span>
              </div>
            )}

            {editing ? (
              <SlideEditor
                slide={slide}
                theme={deck.theme}
                onPatch={(patch) => apply(updateSlideAt(deck, index, patch))}
              />
            ) : (
              <SlideRenderer slide={slide} theme={deck.theme} />
            )}

            {editing ? (
              <div className="mt-2 max-w-3xl">
                <p className="px-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Speaker notes
                </p>
                <AutoGrowTextarea
                  value={slide.notes ?? ""}
                  onChange={(value) => apply(updateSlideAt(deck, index, { notes: value }))}
                  placeholder="What the presenter should say…"
                  ariaLabel={`Speaker notes for slide ${index + 1}`}
                  className="text-sm leading-relaxed text-slate-500"
                />
              </div>
            ) : (
              slide.notes && (
                <p className="mt-2 max-w-3xl px-1.5 text-sm leading-relaxed text-slate-500">
                  <span className="font-medium text-slate-600">Notes — </span>
                  {slide.notes}
                </p>
              )
            )}
          </li>
        ))}
      </ol>

      {editing && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() =>
              apply(insertSlideAfter(deck, deck.slides.length - 1, createSlide("bullets")))
            }
            className="rounded-xl border border-dashed border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-accent hover:text-accent"
          >
            + Add slide
          </button>
        </div>
      )}

      <p className="mt-10 text-center text-xs text-slate-400">
        Changes are saved automatically to your DeckCraft account.
      </p>

      <div className="mt-6">
        <Link
          href="/app/new"
          className="text-sm font-medium text-accent hover:text-accent-strong"
        >
          ← Start another deck
        </Link>
      </div>
    </div>
  );
}

function SlideToolbar({
  index,
  total,
  slide,
  pendingDelete,
  onLayout,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onAdd,
  onDelete,
}: {
  index: number;
  total: number;
  slide: Slide;
  pendingDelete: boolean;
  onLayout: (layout: SlideLayout) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onAdd: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <span className="font-mono text-xs text-slate-400">
        {String(index + 1).padStart(2, "0")} / {total}
      </span>
      <label className="sr-only" htmlFor={`layout-${slide.id}`}>
        Layout
      </label>
      <select
        id={`layout-${slide.id}`}
        value={slide.layout}
        onChange={(event) => onLayout(event.target.value as SlideLayout)}
        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
      >
        {LAYOUT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <div className="ml-auto flex items-center gap-1 text-xs">
        <ToolButton onClick={onMoveUp} disabled={index === 0} title="Move up">
          ↑
        </ToolButton>
        <ToolButton onClick={onMoveDown} disabled={index === total - 1} title="Move down">
          ↓
        </ToolButton>
        <ToolButton onClick={onDuplicate} title="Duplicate slide">
          Duplicate
        </ToolButton>
        <ToolButton onClick={onAdd} title="Add slide below">
          + Add
        </ToolButton>
        <ToolButton onClick={onDelete} disabled={total <= 1} title="Delete slide" danger>
          {pendingDelete ? "Confirm?" : "Delete"}
        </ToolButton>
      </div>
    </div>
  );
}

function ToolButton({
  onClick,
  disabled,
  title,
  danger,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  title: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`rounded-md px-2 py-1 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
        danger
          ? "text-slate-500 hover:bg-red-50 hover:text-red-600"
          : "text-slate-500 hover:bg-slate-100 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
