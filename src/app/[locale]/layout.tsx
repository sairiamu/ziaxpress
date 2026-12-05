import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, type Locale } from "@/config/app";
import { serverEnv } from "@/lib/env/server";
import { ThemeScript } from "@/components/theme/theme-script";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SUPPORTED_LOCALES.includes(locale as Locale)) return {};

  const t = await getTranslations({ locale, namespace: "meta" });
  const baseUrl = serverEnv.NEXT_PUBLIC_APP_URL;
  return {
    metadataBase: new URL(baseUrl),
    title: { default: t("title"), template: `%s | ZiaXpress` },
    description: t("description"),
    alternates: {
      languages: {
        sw: `${baseUrl}/sw`,
        en: `${baseUrl}/en`,
        "x-default": `${baseUrl}/${DEFAULT_LOCALE}`,
      },
    },
  };
}

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children }: Props) {
  const locale = await rootLocale();
  if (!SUPPORTED_LOCALES.includes(locale as Locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${inter.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      {/* token-check-ignore: root layout min-h-screen */}
      <body className="bg-bg-page text-text-primary m-0 min-h-screen p-0">
        <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
