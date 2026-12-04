import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";

type Props = { params: Promise<{ locale: string }> };

function ForgotPasswordFallback() {
  return (
    <main className="bg-bg-page flex min-h-dvh items-center justify-center px-4 py-6">
      <div className="bg-bg-panel border-border-subtle w-full max-w-md space-y-4 rounded-xl border p-7 shadow-sm">
        <Skeleton className="mx-auto h-8 w-40" />
        <Skeleton className="mx-auto h-6 w-56" />
        <Skeleton className="h-12 w-full" />
      </div>
    </main>
  );
}

async function ForgotPasswordContent({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "auth.forgotPassword" });

  return (
    <AuthCard title={t("title")} description={t("description")}>
      <ForgotPasswordForm locale={locale as Locale} />
    </AuthCard>
  );
}

export default function ForgotPasswordPage(props: Props) {
  return (
    <Suspense fallback={<ForgotPasswordFallback />}>
      <ForgotPasswordContent {...props} />
    </Suspense>
  );
}
