import { redirect } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { notFound } from "next/navigation";

export default function DevDashboardRedirect() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  redirect(routes.seller.dashboard() as any);
}
