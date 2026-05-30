// 动态路由:Next.js 16 中 params 是 Promise,必须 await。
// 本阶段为占位;预览 / 行内编辑 / 导出将在后续阶段实现,均由同一份 Deck JSON 驱动。
export default async function DeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
            Deck preview
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Deck reference{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-ink">
              {id}
            </code>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface"
          >
            Export PDF
          </button>
          <button
            type="button"
            className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Export PPTX
          </button>
        </div>
      </div>

      <div className="mt-10 aspect-[16/9] w-full rounded-xl border border-slate-200 bg-surface">
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <p className="font-serif text-xl text-ink">
            Slide preview renders here
          </p>
          <p className="mt-2 max-w-md text-slate-600">
            The generated deck renders slide by slide from a single Deck JSON,
            with inline editing and export.
          </p>
        </div>
      </div>
    </div>
  );
}
