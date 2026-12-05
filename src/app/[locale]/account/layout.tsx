import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";
import { requireVerifiedEmail } from "@/server/auth/guards";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

function AccountGuardFallback() {
  return (
    <main className="bg-bg-page min-h-dvh p-4">
      <div className="bg-bg-panel border-border-subtle mx-auto max-w-5xl space-y-4 rounded-xl border p-6 shadow-sm">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    </main>
  );
}

async function VerifiedAccount({ children, params }: Props) {
  await connection();
  const { locale } = await params;
  await requireVerifiedEmail(locale as Locale);
  return children;
}

export default function AccountLayout(props: Props) {
  return (
    <Suspense fallback={<AccountGuardFallback />}>
      <VerifiedAccount {...props} />
    </Suspense>
  );
}
