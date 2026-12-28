import type { Metadata } from "next";
import { Onest } from "next/font/google";
import { notFound } from "next/navigation";
import { locales, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const onest = Onest({
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
  variable: "--font-onest",
});

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  const path = `/${locale}`;

  return {
    title: dict.meta.title,
    description: dict.meta.description,
    keywords: dict.meta.keywords,
    alternates: {
      canonical: `https://azlingo.ai${path}`,
      languages: {
        az: "https://azlingo.ai/az",
        en: "https://azlingo.ai/en",
        ru: "https://azlingo.ai/ru",
        "x-default": "https://azlingo.ai/az",
      },
    },
    openGraph: {
      images: ["/images/brand/studio.webp"],
      title: dict.meta.title,
      description: dict.meta.description,
      url: `https://azlingo.ai${path}`,
      locale: locale === "az" ? "az_AZ" : locale === "ru" ? "ru_RU" : "en_GB",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale as Locale);

  return (
    <html lang={locale} className={onest.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("az-theme")==="light")document.documentElement.dataset.theme="light"}catch{}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--color-canvas)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--surface)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
        >
          {dict.nav.skipToContent}
        </a>
        <Header dict={dict} locale={locale as Locale} />
        <div id="main-content" className="outline-none">
          {children}
        </div>
        <Footer dict={dict} locale={locale as Locale} />
      </body>
    </html>
  );
}
