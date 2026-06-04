import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DeckCraft — AI decks built for consultants",
    template: "%s · DeckCraft",
  },
  description:
    "Turn a report, document or set of notes into a clean, client-ready presentation deck. Export as an editable PowerPoint file or PDF. Built for consultants and analysts.",
  keywords: [
    "AI presentation maker",
    "consultant deck builder",
    "PowerPoint export",
    "report to slides",
    "AI slide generator",
    "management consulting",
    "client presentation",
  ],
  authors: [{ name: "DeckCraft" }],
  creator: "DeckCraft",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://deckcraft.app",
    siteName: "DeckCraft",
    title: "DeckCraft — AI decks built for consultants",
    description:
      "Turn a report or set of notes into a clean, client-ready presentation deck, then export it as an editable PowerPoint file.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "DeckCraft — AI decks built for consultants",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DeckCraft — AI decks built for consultants",
    description:
      "Turn a report into a client-ready deck. Export as editable PPTX or PDF.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="flex min-h-full flex-col bg-white font-sans text-ink antialiased">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
