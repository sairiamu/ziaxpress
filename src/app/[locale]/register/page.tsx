import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";
import { getCurrentUser } from "@/server/auth/guards";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ as?: string | string[] }>;
};

function AuthPageFallback() {
  return (
    <main className="bg-bg-page flex min-h-dvh items-center justify-center px-4 py-6">
      <div className="bg-bg-panel border-border-subtle w-full max-w-md space-y-4 rounded-xl border p-7 shadow-sm">
        <Skeleton className="mx-auto h-8 w-40" />
        <Skeleton className="mx-auto h-6 w-56" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </main>
  );
}

async function RegisterPageContent({ params, searchParams }: Props) {
  await connection();
  const [{ locale: rawLocale }, query] = await Promise.all([params, searchParams]);
  const locale = rawLocale as Locale;
  if (await getCurrentUser()) redirect({ href: "/account", locale });

  const sellerIntent = query.as === "seller";
  const t = await getTranslations({ locale, namespace: "auth.register" });

  return (
    <AuthCard
      title={sellerIntent ? t("sellerTitle") : t("title")}
      description={sellerIntent ? t("sellerDescription") : t("description")}
    >
      <RegisterForm locale={locale} sellerIntent={sellerIntent} />
    </AuthCard>
  );
}

export default function RegisterPage(props: Props) {
  return (
    <Suspense fallback={<AuthPageFallback />}>
      <RegisterPageContent {...props} />
    </Suspense>
  );
}
