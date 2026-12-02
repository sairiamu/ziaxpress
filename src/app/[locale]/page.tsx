import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HomeContent />;
}

function HomeContent() {
  const t = useTranslations("common");

  return (
    <div className="bg-bg-page flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <main className="border-border-default bg-bg-surface w-full max-w-lg rounded-2xl border p-8 text-center shadow-md sm:p-12">
        <div className="mb-6 inline-flex items-center rounded-full bg-orange-100 px-3.5 py-1 text-xs font-semibold text-orange-700">
          Phase 0b i18n Foundation
        </div>
        <h1 className="text-text-primary mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("appName")}
        </h1>
        <p className="text-text-muted mb-8 text-base leading-relaxed sm:text-lg">
          {t("comingSoon")}
        </p>
        <div className="bg-bg-page text-text-muted border-border-default rounded-lg border p-4 text-xs sm:text-sm">
          Secured with server-side authorization, strict TypeScript, Supabase RLS, and manual
          mobile-money verification.
        </div>
      </main>
    </div>
  );
}
