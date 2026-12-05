import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";
import { getCurrentUser } from "@/server/auth/guards";
import { hasRecoverySession } from "@/server/auth/recovery-session";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; errorId?: string }>;
};

function ResetPasswordFallback() {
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

async function ResetPasswordContent({ params, searchParams }: Props) {
  await connection();
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const validLocale = locale === "en" ? "en" : "sw";
  const t = await getTranslations({ locale: validLocale, namespace: "auth.resetPassword" });
  const errorId =
    typeof query.errorId === "string" && /^[a-f\d]{8}$/i.test(query.errorId)
      ? query.errorId
      : undefined;
  const user = await getCurrentUser();
  const recoveryValid =
    query.error !== "invalid_or_expired" && Boolean(user && (await hasRecoverySession(user.id)));

  return (
    <AuthCard
      title={recoveryValid ? t("title") : t("expiredTitle")}
      description={recoveryValid ? t("description") : t("expiredDescription")}
    >
      {recoveryValid ? (
        <ResetPasswordForm locale={validLocale as Locale} />
      ) : (
        <div className="flex flex-col gap-3">
          {errorId && (
            <p className="text-text-muted text-center text-xs">
              {t("errorReference", { id: errorId })}
            </p>
          )}
          <Link
            href="/forgot-password"
            className="text-link focus-visible:ring-focus-ring block rounded-sm text-center text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            {t("requestAnother")}
          </Link>
        </div>
      )}
    </AuthCard>
  );
}

export default function ResetPasswordPage(props: Props) {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent {...props} />
    </Suspense>
  );
}
