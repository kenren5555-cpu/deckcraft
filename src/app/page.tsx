import Link from "next/link";

const steps = [
  {
    n: "01",
    title: "Paste your content",
    body: "Drop in a report, a document or rough notes. No formatting required.",
  },
  {
    n: "02",
    title: "Review the deck",
    body: "DeckCraft proposes a clear structure — sections, key points and a narrative flow.",
  },
  {
    n: "03",
    title: "Edit and export",
    body: "Refine any slide inline, then export an editable .pptx or a clean PDF.",
  },
];

export default function Home() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-28">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">
          For consultants and analysts
        </p>
        <h1 className="mt-5 max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
          Turn your thinking into a deck the client can act on.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
          DeckCraft shapes a report, document or set of notes into a clear,
          client-ready presentation — then exports it as a PowerPoint file you
          can keep editing.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="/app/new"
            className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong"
          >
            Start a deck
          </Link>
          <Link
            href="/pricing"
            className="rounded-xl border border-slate-300 px-6 py-3 font-medium text-ink transition-colors hover:bg-surface"
          >
            See pricing
          </Link>
        </div>
      </section>

      <section className="border-t border-slate-200/70 bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-ink">
            From raw material to a finished deck
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {steps.map((step) => (
              <div key={step.n}>
                <div className="font-serif text-sm text-accent">{step.n}</div>
                <h3 className="mt-2 text-lg font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-slate-600">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
