import { redirect } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { notFound } from "next/navigation";

export default async function DevRenewRedirect({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  const resolved = await params;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  redirect(`${routes.seller.products()}/${resolved.id}/renew` as any);
}
