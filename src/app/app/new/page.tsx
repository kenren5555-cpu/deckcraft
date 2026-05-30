import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New deck",
};

const deckTypes = [
  "Strategy recommendation",
  "Market or industry overview",
  "Project kickoff",
  "Findings and analysis",
  "Client proposal",
];

const tones = [
  "Executive — concise and high level",
  "Detailed — thorough and analytical",
  "Persuasive — building a case",
];

export default function NewDeckPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
        New deck
      </h1>
      <p className="mt-2 text-slate-600">
        Paste your source content and choose how it should read. DeckCraft turns
        it into a structured, client-ready deck.
      </p>

      <form className="mt-10 space-y-6">
        <div>
          <label htmlFor="source" className="block text-sm font-medium text-ink">
            Source content
          </label>
          <textarea
            id="source"
            name="source"
            rows={10}
            placeholder="Paste a report, document or your notes here..."
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 text-ink shadow-sm outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-ink">
              Deck type
            </label>
            <select
              id="type"
              name="type"
              defaultValue={deckTypes[0]}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-ink shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              {deckTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tone" className="block text-sm font-medium text-ink">
              Audience and tone
            </label>
            <select
              id="tone"
              name="tone"
              defaultValue={tones[0]}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-ink shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              {tones.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong"
          >
            Generate deck
          </button>
          <span className="text-sm text-slate-500">
            Your content stays private to your account.
          </span>
        </div>
      </form>
    </div>
  );
}
