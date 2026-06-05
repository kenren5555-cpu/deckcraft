import Link from "next/link";
import type { Metadata } from "next";
import { getCurrentLocale, getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const { home } = getDictionary(locale);
  return {
    title: home.metaTitle,
    description: home.metaDescription,
  };
}

export default async function Home() {
  const locale = await getCurrentLocale();
  const { home } = getDictionary(locale);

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
            description: home.schemaDescription,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
              description: home.offerDescription,
            },
          }),
        }}
      />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-28">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">
          {home.eyebrow}
        </p>
        <h1 className="mt-5 max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
          {home.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
          {home.description}
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="/app/new"
            className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong"
          >
            {home.primaryCta}
          </Link>
          <Link
            href="/pricing"
            className="rounded-xl border border-slate-300 px-6 py-3 font-medium text-ink transition-colors hover:bg-surface"
          >
            {home.secondaryCta}
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-slate-200/70 bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-sm font-medium uppercase tracking-widest text-accent">
            {home.howEyebrow}
          </p>
          <h2 className="mt-2 max-w-lg font-serif text-2xl font-semibold tracking-tight text-ink">
            {home.howTitle}
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {home.steps.map((step) => (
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
          {home.featuresEyebrow}
        </p>
        <h2 className="mt-2 max-w-lg font-serif text-2xl font-semibold tracking-tight text-ink">
          {home.featuresTitle}
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {home.features.map((f) => (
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
            {home.audiencesEyebrow}
          </p>
          <h2 className="mt-2 max-w-lg font-serif text-2xl font-semibold tracking-tight text-ink">
            {home.audiencesTitle}
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {home.audiences.map((a) => (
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
          {home.faqEyebrow}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-ink">
          {home.faqTitle}
        </h2>
        <dl className="mt-8 divide-y divide-slate-200">
          {home.faqs.map((item) => (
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
            {home.finalTitle}
          </h2>
          <p className="mt-3 text-slate-600">{home.finalBody}</p>
          <Link
            href="/app/new"
            className="mt-6 inline-block rounded-xl bg-accent px-7 py-3 font-medium text-white shadow-sm transition-colors hover:bg-accent-strong"
          >
            {home.finalCta}
          </Link>
        </div>
      </section>
    </div>
  );
}
