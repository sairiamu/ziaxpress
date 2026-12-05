import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { ResendConfirmationForm } from "@/components/auth/resend-confirmation-form";
import { SellerSetupRetryForm } from "@/components/auth/seller-setup-retry-form";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";
import { routes } from "@/config/routes";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { registrationFields } from "@/modules/auth/schemas";
import { getCurrentUser } from "@/server/auth/guards";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    email?: string | string[];
    error?: string | string[];
    intent?: string | string[];
    next?: string | string[];
    errorId?: string | string[];
  }>;
};

function VerifyPageFallback() {
  return (
    <main className="bg-bg-page flex min-h-dvh items-center justify-center px-4 py-6">
      <div className="bg-bg-panel border-border-subtle w-full max-w-md space-y-4 rounded-xl border p-7 shadow-sm">
        <Skeleton className="mx-auto h-8 w-40" />
        <Skeleton className="mx-auto h-6 w-56" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </main>
  );
}

async function VerifyEmailPageContent({ params, searchParams }: Props) {
  await connection();
  const [{ locale: rawLocale }, query] = await Promise.all([params, searchParams]);
  const locale = rawLocale as Locale;
  const next = safeRedirectPath(query.next, locale);
  const intent = query.intent === "seller" ? "seller" : "customer";
  const parsedEmail = query.email ? registrationFields.email.safeParse(query.email) : null;
  const email = parsedEmail?.success ? parsedEmail.data : undefined;
  const sellerSetupFailed = query.error === "seller_setup_failed";
  const errorId =
    typeof query.errorId === "string" && /^[a-f\d]{8}$/i.test(query.errorId)
      ? query.errorId
      : undefined;

  const user = await getCurrentUser();
  if (user?.email_confirmed_at && !sellerSetupFailed) redirect({ href: next, locale });

  const t = await getTranslations({ locale, namespace: "auth.verifyEmail" });
  const invalidLink = query.error === "invalid_or_expired";

  return (
    <AuthCard
      title={t("title")}
      description={intent === "seller" ? t("sellerDescription") : t("description")}
    >
      <div className="flex flex-col gap-5">
        {invalidLink && (
          <p className="text-status-danger-fg text-sm leading-5" role="alert">
            {t("invalidLink")}
          </p>
        )}
        {sellerSetupFailed && (
          <p className="text-status-danger-fg text-sm leading-5" role="alert">
            {t("sellerSetupFailed")}
          </p>
        )}
        {errorId && (
          <p className="text-text-muted text-center text-xs">
            {t("errorReference", { id: errorId })}
          </p>
        )}
        {sellerSetupFailed && user?.email_confirmed_at ? (
          <SellerSetupRetryForm locale={locale} />
        ) : (
          <ResendConfirmationForm locale={locale} email={email} intent={intent} next={next} />
        )}
        <p className="text-text-muted text-center text-sm leading-5">
          <Link
            href={intent === "seller" ? `${routes.register()}?as=seller` : routes.register()}
            className="text-link focus-visible:ring-focus-ring rounded-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            {t("useDifferentEmail")}
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}

export default function VerifyEmailPage(props: Props) {
  return (
    <Suspense fallback={<VerifyPageFallback />}>
      <VerifyEmailPageContent {...props} />
    </Suspense>
  );
}
