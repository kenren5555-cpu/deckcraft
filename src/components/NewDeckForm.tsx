"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { NewDeckLabels } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";

export function NewDeckForm({
  labels,
  locale,
}: {
  labels: NewDeckLabels;
  locale: Locale;
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [deckTypeIndex, setDeckTypeIndex] = useState(0);
  const [toneIndex, setToneIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const deckType = labels.deckTypes[deckTypeIndex] ?? labels.deckTypes[0];
  const tone = labels.tones[toneIndex] ?? labels.tones[0];

  // 上传 .docx → 服务端 mammoth 抽文本 → 回填到输入框(用户可复核 / 编辑后再生成)。
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // 允许重复选择同一文件
    if (!file) return;
    setError(null);
    setShowUpgrade(false);
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body: data });
      if (res.status === 401) {
        router.push("/login?redirect=/app/new");
        return;
      }
      const body: { text?: string; error?: string } = await res
        .json()
        .catch(() => ({}));
      if (!res.ok || !body.text) {
        setError(body.error ?? labels.readError);
        return;
      }
      setContent(body.text);
    } catch {
      setError(labels.uploadError);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setShowUpgrade(false);
    if (content.trim().length < 20) {
      setError(labels.tooShort);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, deckType, tone, locale }),
      });

      // 未登录:中间件通常已拦截,这里兜底引导到登录页。
      if (res.status === 401) {
        router.push("/login?redirect=/app/new");
        return;
      }

      const data: { id?: string; error?: string; code?: string } = await res.json();

      // 额度用尽:提示并引导升级。
      if (res.status === 402 || data.code === "quota_exceeded") {
        setError(data.error ?? labels.quotaError);
        setShowUpgrade(true);
        return;
      }
      if (!res.ok || !data.id) {
        setError(data.error ?? labels.generationError);
        return;
      }
      router.push(`/app/deck/${data.id}`);
    } catch {
      setError(labels.serverError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-6">
      <div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="source" className="block text-sm font-medium text-ink">
            {labels.sourceContent}
          </label>
          <label
            className={`cursor-pointer text-sm font-medium text-accent transition-colors hover:text-accent-strong ${
              uploading || loading ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {uploading ? labels.reading : labels.uploadDocx}
            <input
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="sr-only"
              onChange={handleFile}
              disabled={uploading || loading}
            />
          </label>
        </div>
        <textarea
          id="source"
          name="source"
          rows={10}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder={labels.sourcePlaceholder}
          className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 text-ink shadow-sm outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
        <p className="mt-1.5 text-xs text-slate-400">
          {labels.sourceHint}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-ink">
            {labels.deckType}
          </label>
          <select
            id="type"
            name="type"
            value={deckTypeIndex}
            onChange={(event) => setDeckTypeIndex(Number(event.target.value))}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-ink shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          >
            {labels.deckTypes.map((option, index) => (
              <option key={option} value={index}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tone" className="block text-sm font-medium text-ink">
            {labels.tone}
          </label>
          <select
            id="tone"
            name="tone"
            value={toneIndex}
            onChange={(event) => setToneIndex(Number(event.target.value))}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-ink shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          >
            {labels.tones.map((option, index) => (
              <option key={option} value={index}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          {showUpgrade && (
            <Link
              href="/pricing"
              className="ml-2 font-medium text-accent underline hover:text-accent-strong"
            >
              {labels.viewPlans}
            </Link>
          )}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? labels.generating : labels.generate}
        </button>
        <span className="text-sm text-slate-500">
          {loading ? labels.loadingHint : labels.privacyHint}
        </span>
      </div>
    </form>
  );
}
