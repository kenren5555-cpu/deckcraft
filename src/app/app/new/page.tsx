import type { Metadata } from "next";
import { NewDeckForm } from "@/components/NewDeckForm";
import { getCurrentLocale, getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const { newDeck } = getDictionary(locale);
  return { title: newDeck.metaTitle };
}

export default async function NewDeckPage() {
  const locale = await getCurrentLocale();
  const { newDeck } = getDictionary(locale);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
        {newDeck.title}
      </h1>
      <p className="mt-2 text-slate-600">{newDeck.subtitle}</p>
      <NewDeckForm labels={newDeck} locale={locale} />
    </div>
  );
}
