import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { getCurrentLocale, getDictionary } from "@/lib/i18n";
import { HTML_LANG } from "@/lib/locales";
import { siteUrlFromEnv } from "@/lib/site";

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

const siteUrl = siteUrlFromEnv();

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const { home } = getDictionary(locale);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: home.metaTitle,
      template: "%s · DeckCraft",
    },
    description: home.metaDescription,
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
    applicationName: "DeckCraft",
    creator: "DeckCraft",
    publisher: "DeckCraft",
    manifest: "/manifest.json",
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: HTML_LANG[locale].replace("-", "_"),
      url: "/",
      siteName: "DeckCraft",
      title: home.metaTitle,
      description: home.metaDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: home.metaTitle,
      description: home.metaDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getCurrentLocale();
  const dict = getDictionary(locale);

  return (
    <html
      lang={HTML_LANG[locale]}
      className={`${inter.variable} ${fraunces.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-ink antialiased">
        <Nav locale={locale} labels={dict.nav} />
        <main className="flex-1">{children}</main>
        <Footer labels={dict.footer} />
      </body>
    </html>
  );
}
