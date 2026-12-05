import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { getCurrentUser } from "@/server/auth/guards";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string | string[] }>;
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

async function LoginPageContent({ params, searchParams }: Props) {
  await connection();
  const [{ locale: rawLocale }, query] = await Promise.all([params, searchParams]);
  const locale = rawLocale as Locale;
  if (await getCurrentUser()) redirect({ href: "/account", locale });

  const next = safeRedirectPath(query.next, locale);
  const t = await getTranslations({ locale, namespace: "auth.login" });

  return (
    <AuthCard title={t("title")} description={t("description")}>
      <LoginForm locale={locale} next={next} />
    </AuthCard>
  );
}

export default function LoginPage(props: Props) {
  return (
    <Suspense fallback={<AuthPageFallback />}>
      <LoginPageContent {...props} />
    </Suspense>
  );
}
