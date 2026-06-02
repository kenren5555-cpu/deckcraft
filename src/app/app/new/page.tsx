import type { Metadata } from "next";
import { NewDeckForm } from "@/components/NewDeckForm";

export const metadata: Metadata = {
  title: "New deck",
};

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
      <NewDeckForm />
    </div>
  );
}
