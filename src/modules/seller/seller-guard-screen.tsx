import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/app";
import type { SellerGuardOutcome } from "@/server/auth/guards";

type ScreenKind = Extract<SellerGuardOutcome["kind"], "rejected" | "suspended" | "error">;

export async function SellerGuardScreen({ locale, kind }: { locale: Locale; kind: ScreenKind }) {
  const t = await getTranslations({ locale, namespace: "sellerAccess" });
  const copy = {
    rejected: { title: t("rejectedTitle"), description: t("rejectedDescription") },
    suspended: { title: t("suspendedTitle"), description: t("suspendedDescription") },
    error: { title: t("errorTitle"), description: t("errorDescription") },
  }[kind];

  return (
    <main className="bg-bg-page flex min-h-dvh items-center justify-center px-4 py-8">
      <section className="bg-bg-panel border-border-subtle w-full max-w-xl space-y-3 rounded-xl border p-6 shadow-sm">
        <h1 className="text-text-primary text-xl font-bold">{copy.title}</h1>
        <p className="text-text-secondary text-sm leading-6">{copy.description}</p>
      </section>
    </main>
  );
}
