"use client";

// 行内编辑的基础控件,供 SlideEditor / DeckEditor 复用。

// 随内容自动撑高的文本域:用 CSS grid「镜像层」技巧(隐藏的同排版副本撑开高度,
// textarea 拉伸填满),无需 ref / effect,SSR 安全且不会有光标跳动。
// className 同时作用于 textarea 与镜像层 —— 两者排版必须一致才能精确对齐。
export function AutoGrowTextarea({
  value,
  onChange,
  className = "",
  placeholder,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
}) {
  const shared = `whitespace-pre-wrap break-words px-1.5 py-0.5 ${className}`;
  return (
    <div className="grid w-full">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={1}
        placeholder={placeholder}
        aria-label={ariaLabel}
        spellCheck={false}
        className={`col-start-1 row-start-1 w-full resize-none overflow-hidden border-0 bg-transparent outline-none transition-colors placeholder:text-slate-300 hover:bg-slate-50 focus:bg-accent/5 ${shared}`}
      />
      {/* 隐藏镜像层:撑开高度。末尾补一个空格,保证尾部换行也能被量到。 */}
      <div aria-hidden className={`invisible col-start-1 row-start-1 w-full ${shared}`}>
        {value ? value + " " : " "}
      </div>
    </div>
  );
}

// 可编辑的要点列表(bullets / two_column 的左右栏):逐条编辑、删除、追加。
export function EditableList({
  items,
  onChange,
  markerClass,
  itemClassName = "",
  placeholder,
  addLabel,
  ariaPrefix,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  markerClass: string;
  itemClassName?: string;
  placeholder?: string;
  addLabel: string;
  ariaPrefix: string;
}) {
  const setItem = (i: number, value: string) =>
    onChange(items.map((it, idx) => (idx === i ? value : it)));
  const removeItem = (i: number) =>
    onChange(items.filter((_, idx) => idx !== i));
  const addItem = () => onChange([...items, ""]);

  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="group flex items-start gap-3">
          <span
            className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${markerClass}`}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <AutoGrowTextarea
              value={item}
              onChange={(value) => setItem(i, value)}
              placeholder={placeholder}
              ariaLabel={`${ariaPrefix} ${i + 1}`}
              className={itemClassName}
            />
          </div>
          <button
            type="button"
            onClick={() => removeItem(i)}
            aria-label={`Remove ${ariaPrefix.toLowerCase()} ${i + 1}`}
            className="mt-1 shrink-0 rounded p-1 text-slate-300 opacity-0 transition hover:text-red-500 focus:opacity-100 group-hover:opacity-100"
          >
            <RemoveGlyph />
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={addItem}
          className="ml-5 rounded-md px-1.5 py-0.5 text-sm text-accent transition-colors hover:bg-accent/5"
        >
          + {addLabel}
        </button>
      </li>
    </ul>
  );
}

function RemoveGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M3 3l8 8M11 3l-8 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
