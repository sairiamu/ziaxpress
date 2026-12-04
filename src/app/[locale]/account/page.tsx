import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";

type Props = { params: Promise<{ locale: string }> };

function AccountPageFallback() {
  return (
    <main className="bg-bg-page flex min-h-dvh items-center justify-center px-4 py-6">
      <div className="bg-bg-panel border-border-subtle w-full max-w-md space-y-4 rounded-xl border p-7 shadow-sm">
        <Skeleton className="mx-auto h-8 w-40" />
        <Skeleton className="mx-auto h-6 w-56" />
        <Skeleton className="h-10 w-full" />
      </div>
    </main>
  );
}

async function AccountPageContent({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth.account" });

  return (
    <AuthCard title={t("title")} description={t("description")}>
      <Link
        href={routes.home()}
        className="text-link focus-visible:ring-focus-ring block rounded-sm text-center text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
      >
        {t("continueShopping")}
      </Link>
    </AuthCard>
  );
}

export default function AccountPage(props: Props) {
  return (
    <Suspense fallback={<AccountPageFallback />}>
      <AccountPageContent {...props} />
    </Suspense>
  );
}
