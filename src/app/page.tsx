import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DeckCraft — AI decks built for consultants",
  description:
    "Turn a report, document or set of notes into a clean, client-ready presentation deck, then export it as an editable PowerPoint file.",
};

const features = [
  {
    title: "AI that understands structure",
    body: "Not just bullet points — DeckCraft crafts a narrative with sections, transitions, and a clear story arc. Every slide carries an insight, not just a label.",
  },
  {
    title: "Editable PowerPoint export",
    body: "Export as a real .pptx file with editable text boxes — not a flat image. Your team can keep tweaking in PowerPoint, Keynote, or WPS. That's the moat.",
  },
  {
    title: "Your brand, not ours",
    body: "Set your logo, colors and business name once. They flow into every preview, PDF and .pptx export automatically. The deck looks like yours from day one.",
  },
  {
    title: "Inline editing, no round-trips",
    body: "Edit every slide title, bullet and speaker note right in the browser. Changes save automatically. Switch between edit and preview in one click.",
  },
  {
    title: "Upload .docx, skip the paste",
    body: "Drop a Word document and we pull the text in. Review it before generating — you stay in control of what goes into the deck.",
  },
  {
    title: "Built for consultants",
    body: "Strategy decks, market overviews, project kickoffs, findings reports, client proposals — every template is shaped for the kind of work you actually do.",
  },
];

const audiences = [
  {
    label: "Management consultants",
    desc: "Turn a week of analysis into a board-ready deck in minutes, not hours.",
  },
  {
    label: "Financial analysts",
    desc: "Market overviews, investment theses, due diligence summaries — structured and clear.",
  },
  {
    label: "Independent advisors",
    desc: "Deliver polished, branded decks without a design team or a slide monkey.",
  },
  {
    label: "Project leads",
    desc: "Kickoff decks, status updates, proposals — communicate with clarity and confidence.",
  },
];

const faqs = [
  {
    q: "Does the AI make up facts?",
    a: "DeckCraft is grounded in your source material. It organizes and frames — it does not invent data, numbers or claims. The system prompt explicitly instructs the model to stay rooted in what you provide.",
  },
  {
    q: "Can I edit the deck after generation?",
    a: "Yes. Every slide title, bullet, section body and speaker note is editable inline in the browser. You can also change layouts, reorder slides, add or remove slides — all before export.",
  },
  {
    q: "What does the PowerPoint file look like?",
    a: "A real .pptx with separate, editable text boxes on each slide. Uses fonts that ship with PowerPoint, Keynote and WPS (Georgia + Calibri). No images-as-slides — you can keep editing.",
  },
  {
    q: "How is this different from other AI slide tools?",
    a: "Most tools give you templated, image-heavy slides you can barely edit. DeckCraft is built for a specific workflow: paste content → review a narrative deck → tweak it → export as a working PowerPoint file. It's for people who need decks that hold up in a boardroom.",
  },
  {
    q: "Is my data private?",
    a: "Your content is stored in your own account and only you can access it. We do not use your data to train models. The AI generation is stateless — your content goes to the model, generates a deck, and that's it.",
  },
  {
    q: "What's the limit on the free plan?",
    a: "The free plan includes 5 deck generations per calendar month, with a small 'Made with DeckCraft' watermark on exports. Upgrade to Pro for unlimited decks and watermark-free exports.",
  },
];

export default function Home() {
  return (
    <div>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "DeckCraft",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            description:
              "AI-powered presentation deck builder for consultants and analysts. Turn reports into client-ready PowerPoint decks.",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
              description: "Free plan with 5 decks per month",
            },
          }),
        }}
      />

      {/* Hero */}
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
          can keep editing. Built for the kind of decks that hold up in a
          boardroom.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="/app/new"
            className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong"
          >
            Start a deck — free
          </Link>
          <Link
            href="/pricing"
            className="rounded-xl border border-slate-300 px-6 py-3 font-medium text-ink transition-colors hover:bg-surface"
          >
            See pricing
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-slate-200/70 bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-sm font-medium uppercase tracking-widest text-accent">
            How it works
          </p>
          <h2 className="mt-2 max-w-lg font-serif text-2xl font-semibold tracking-tight text-ink">
            From raw material to a finished deck in three steps
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              {
                n: "01",
                title: "Paste your content",
                body: "Drop in a report, a Word document or rough notes. No formatting required — we pull the text and you confirm it.",
              },
              {
                n: "02",
                title: "Review the structure",
                body: "DeckCraft proposes a clear narrative — sections, key points, transitions. Every slide carries an insight.",
              },
              {
                n: "03",
                title: "Edit and export",
                body: "Refine any slide inline, switch themes, then export an editable .pptx or a clean PDF.",
              },
            ].map((step) => (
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

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">
          Features
        </p>
        <h2 className="mt-2 max-w-lg font-serif text-2xl font-semibold tracking-tight text-ink">
          Everything you need to go from notes to a deck
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-accent/30 hover:shadow"
            >
              <h3 className="font-serif text-lg font-semibold text-ink">
                {f.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <section className="border-t border-slate-200/70 bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-sm font-medium uppercase tracking-widest text-accent">
            Who it&rsquo;s for
          </p>
          <h2 className="mt-2 max-w-lg font-serif text-2xl font-semibold tracking-tight text-ink">
            Built for people whose decks need to hold up under scrutiny
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {audiences.map((a) => (
              <div
                key={a.label}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-semibold text-ink">{a.label}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {a.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">
          FAQ
        </p>
        <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-ink">
          Quick answers
        </h2>
        <dl className="mt-8 divide-y divide-slate-200">
          {faqs.map((item) => (
            <div key={item.q} className="py-5">
              <dt className="font-medium text-ink">{item.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Final CTA */}
      <section className="border-t border-slate-200/70 bg-surface">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-ink">
            Ready to ship a better deck?
          </h2>
          <p className="mt-3 text-slate-600">
            Start free. Five decks a month. No credit card required.
          </p>
          <Link
            href="/app/new"
            className="mt-6 inline-block rounded-xl bg-accent px-7 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong"
          >
            Start a deck
          </Link>
        </div>
      </section>
    </div>
  );
}
