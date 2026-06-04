"use client";

import { useState, type FormEvent } from "react";
import {
  DEFAULT_ACCENT,
  DEFAULT_ACCENT_STRONG,
  sanitizeHexColor,
  type BrandSettings,
} from "@/lib/brand";

type Status = "idle" | "saving" | "saved" | "error";

// 品牌设置表单 + 实时预览。配色用原生取色器 + 可手输 hex;Logo 用公网 URL。
// 预览区通过覆盖 --color-accent 让示例幻灯片即时反映品牌色(与导出口径一致)。
export function BrandForm({ initial }: { initial: BrandSettings | null }) {
  const [businessName, setBusinessName] = useState(initial?.businessName ?? "");
  const [primary, setPrimary] = useState(initial?.primaryColor ?? "");
  const [secondary, setSecondary] = useState(initial?.secondaryColor ?? "");
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? "");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const previewAccent = sanitizeHexColor(primary) ?? DEFAULT_ACCENT;
  const previewAccentStrong =
    sanitizeHexColor(secondary) ?? sanitizeHexColor(primary) ?? DEFAULT_ACCENT_STRONG;
  const previewLogo = logoUrl.trim();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus("saving");
    try {
      const res = await fetch("/api/brand", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          primaryColor: primary,
          secondaryColor: secondary,
          logoUrl,
        }),
      });
      const data: { error?: string } = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Could not save your brand settings.");
        return;
      }
      setStatus("saved");
    } catch {
      setStatus("error");
      setError("Could not reach the server. Please try again.");
    }
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr]">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="biz" className="block text-sm font-medium text-ink">
            Business name
          </label>
          <input
            id="biz"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Northbridge Advisory"
            maxLength={120}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-ink shadow-sm outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <p className="mt-1.5 text-xs text-slate-400">
            Appears on title and closing slides, and on exports.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <ColorField
            id="primary"
            label="Primary color"
            hint="Your accent / brand color"
            value={primary}
            fallback={DEFAULT_ACCENT}
            onChange={setPrimary}
          />
          <ColorField
            id="secondary"
            label="Secondary color"
            hint="Darker shade (optional)"
            value={secondary}
            fallback={DEFAULT_ACCENT_STRONG}
            onChange={setSecondary}
          />
        </div>

        <div>
          <label htmlFor="logo" className="block text-sm font-medium text-ink">
            Logo URL
          </label>
          <input
            id="logo"
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://…/logo.png"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-ink shadow-sm outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <p className="mt-1.5 text-xs text-slate-400">
            Paste a public PNG or SVG URL (transparent background works best).
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={status === "saving"}
            className="rounded-xl bg-accent px-6 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "saving" ? "Saving…" : "Save brand kit"}
          </button>
          {status === "saved" && (
            <span className="text-sm text-slate-500" role="status">
              Saved — new exports will use it.
            </span>
          )}
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
      </form>

      {/* 实时预览:示例标题页随品牌色 / Logo 即时变化 */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Preview
        </p>
        <div
          style={
            {
              "--color-accent": previewAccent,
              "--color-accent-strong": previewAccentStrong,
            } as React.CSSProperties
          }
          className="mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex h-full flex-col px-8 py-7">
            {previewLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewLogo}
                alt=""
                className="mb-4 h-8 w-auto object-contain"
              />
            ) : null}
            <span className="block h-1 w-10 rounded-full bg-accent" aria-hidden />
            <h3 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-ink">
              A clear, client-ready title
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
              The subtitle sets up the story for your audience.
            </p>
            <div className="mt-auto flex items-center gap-2 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              <span className="font-medium text-slate-500">
                {businessName.trim() || "Your business name"}
              </span>
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Applied to the workspace preview, the print/PDF view and your .pptx
          exports.
        </p>
      </div>
    </div>
  );
}

function ColorField({
  id,
  label,
  hint,
  value,
  fallback,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
}) {
  const swatch = sanitizeHexColor(value) ?? fallback;
  return (
    <div>
      <label htmlFor={`${id}-hex`} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="mt-2 flex items-center gap-2">
        <input
          aria-label={`${label} picker`}
          type="color"
          value={swatch}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
        />
        <input
          id={`${id}-hex`}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={fallback}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-ink shadow-sm outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
      </div>
      <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
    </div>
  );
}
